import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bar, Radar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend, RadialLinearScale, PointElement, LineElement, Filler } from 'chart.js';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import { 
  FaFileAlt, FaRobot, FaClipboardList, FaCompass, FaChalkboardTeacher, 
  FaChartPie, FaCheckCircle, FaRegCircle, FaFire, FaTrophy, FaBolt, 
  FaArrowRight, FaUserGraduate, FaCode, FaBriefcase, FaLightbulb, FaPlay, FaGraduationCap
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, RadialLinearScale, PointElement, LineElement, Filler);

function calcCompletion(u) {
  if (!u) return 0;
  const fields = [u.name, u.email, u.phone, u.education, u.experience, u.skills?.length > 0 ? 'y' : ''];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
}

function ProgressRing({ value, size = 120, stroke = 8, color = '#6366f1' }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  return (
    <div className="dash-progress-ring" style={{ width: size, height: size, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1.2s ease' }} />
      </svg>
      <div style={{ position: 'absolute', fontSize: size * 0.22, fontWeight: 900, color: 'var(--on-surface)' }}>{value}%</div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [latestScore, setLatestScore] = useState(null);
  const [interviewHistory, setInterviewHistory] = useState([]);
  const [learningData, setLearningData] = useState(null);
  const [explorePaths, setExplorePaths] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [warningModal, setWarningModal] = useState(false);
  const pollInterval = useRef(null);

  const isLight = theme === 'light';
  const strokeColor = isLight ? '#4648D4' : '#a5b4fc';
  const emerald = isLight ? '#006C49' : '#4edea2';
  const amber = '#f59e0b';
  const purple = '#6366f1';

  useEffect(() => {
    loadData();
    pollInterval.current = setInterval(loadData, 15000); // Poll every 15s for real-time updates
    return () => clearInterval(pollInterval.current);
  }, []);

  const loadData = async () => {
    try {
      const [profileData, scoreData, interviewData, learningSummary, exploreData] = await Promise.all([
        apiFetch('/users/profile'),
        apiFetch('/tests/results'),
        apiFetch('/interviews/history').catch(() => ({ sessions: [] })),
        apiFetch('/users/learning-summary'),
        apiFetch('/careers/explore')
      ]);

      setProfile(profileData.user);
      if (scoreData.results?.length) setLatestScore(scoreData.results[0]);
      setInterviewHistory(interviewData.sessions || []);
      setLearningData(learningSummary);
      setExplorePaths(exploreData.careers.filter(c => !c.enrolled));

      if (profileData.user.selectedPath) {
        const pathId = profileData.user.selectedPath._id || profileData.user.selectedPath;
        const skillData = await apiFetch(`/careers/${pathId}/skills`);
        setSkills(skillData.skills || []);
      }
    } catch (err) { console.error(err); }
    setLoaded(true);
  };

  const handleEnroll = async (pathId) => {
    if (learningData?.enrolledCount >= 3) {
      setWarningModal(true);
      return;
    }
    try {
      await apiFetch('/users/enroll-path', {
        method: 'POST',
        body: JSON.stringify({ pathId })
      });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUnenroll = async (pathId) => {
    if (!window.confirm('Are you sure you want to unenroll from this pathway? Your progress will be saved but it will no longer be active on your dashboard.')) return;
    try {
      await apiFetch(`/users/unenroll-path/${pathId}`, { method: 'DELETE' });
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const profileCompletion = calcCompletion(profile);
  const aptitudeScore = latestScore?.total > 0 ? Math.round((latestScore.score / latestScore.total) * 100) : 0;
  const lastInterview = interviewHistory[0];
  const interviewAvg = lastInterview ? Math.round((lastInterview.avgScore || 0) * 10) : 0;

  const readiness = aptitudeScore > 0 || interviewAvg > 0
    ? Math.round((aptitudeScore * 0.4 + interviewAvg * 0.4 + profileCompletion * 0.2))
    : 0;

  const weakTopics = latestScore?.weakTopics ? latestScore.weakTopics.split(',').map(t => t.trim().toLowerCase()) : [];
  const profValues = skills.length > 0 ? skills.map((s) => {
    if (!latestScore) return 0;
    const isWeak = weakTopics.some(t => s.skillName.toLowerCase().includes(t));
    return isWeak ? Math.max(10, Math.round(s.weight * 0.35)) : Math.round(s.weight * 0.7 + aptitudeScore * 0.3);
  }) : [];

  const radarData = {
    labels: skills.length > 0 ? skills.slice(0, 6).map(s => s.skillName) : ['N/A'],
    datasets: [{
      label: 'Proficiency', data: skills.length > 0 ? profValues.slice(0, 6) : [0],
      backgroundColor: 'rgba(99,102,241,0.15)', borderColor: purple, pointBackgroundColor: purple, borderWidth: 2
    }]
  };
  const radarOpts = {
    responsive: true, maintainAspectRatio: false,
    scales: { r: { beginAtZero: true, max: 100, ticks: { display: false }, grid: { color: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)' }, pointLabels: { color: isLight ? '#374151' : '#d1d5db', font: { size: 11, weight: 600 } } } },
    plugins: { legend: { display: false } }
  };

  const barData = {
    labels: skills.length > 0 ? skills.map(s => s.skillName) : ['No path'],
    datasets: [{ label: 'Proficiency', data: skills.length > 0 ? profValues : [0],
      backgroundColor: skills.length > 0 ? skills.map((_, i) => i % 2 === 0 ? 'rgba(99,102,241,0.7)' : 'rgba(78,222,162,0.7)') : ['rgba(128,128,128,0.2)'],
      borderRadius: 8, barPercentage: 0.6 }]
  };
  const barOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
    scales: { x: { ticks: { color: isLight ? '#6b7280' : '#9ca3af', font: { size: 10 } }, grid: { display: false } }, y: { ticks: { color: isLight ? '#6b7280' : '#9ca3af' }, grid: { color: isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)' }, min: 0, max: 100 } }
  };

  const goals = [
    { label: 'Complete Aptitude Quiz', done: !!latestScore, link: '/test', icon: <FaClipboardList /> },
    { label: 'Practice Mock Interview', done: interviewHistory.length > 0, link: '/interview-select', icon: <FaRobot /> },
    { label: 'Update Your Resume', done: false, link: '/resume-analyzer', icon: <FaFileAlt /> },
    { label: 'Complete Your Profile', done: profileCompletion === 100, link: '/profile', icon: <FaUserGraduate /> },
  ];
  const goalsCompleted = goals.filter(g => g.done).length;

  if (!loaded) return <div className="loading-screen text-accent font-black">Syncing Learning Ecosystem...</div>;

  return (
    <div className="page-container" style={{ maxWidth: 1300 }}>
      
      {/* Warning Modal */}
      <AnimatePresence>
        {warningModal && (
          <div className="lp-modal-overlay" onClick={() => setWarningModal(false)}>
            <motion.div className="lp-modal" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={e => e.stopPropagation()}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>⚡</div>
              <h3>Pathway Limit Reached</h3>
              <p>You already have 3 active pathways. Focus on completing or unenroll from one to start a new learning journey.</p>
              <button className="lp-modal-btn" onClick={() => setWarningModal(false)}>Got it!</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <div className="dash-hero dash-fade dash-fade-1" style={{ marginBottom: 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
        <div style={{ flex: 1, minWidth: 280 }}>
          <div className="lp-xp-bar">
            <span className="lp-xp-badge">🔥 {learningData?.xp || 0} XP</span>
            <span className="lp-streak-badge">⚡ {learningData?.streak?.count || 0} Day Streak</span>
            {learningData?.badges?.slice(0, 3).map((b, i) => (
              <span key={i} className="lp-badge-chip">🏅 {b.replace(/_/g, ' ')}</span>
            ))}
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: 'var(--on-surface)', marginBottom: 8 }}>
            Hi, {profile?.name?.split(' ')[0] || 'Student'}! Ready to grow?
          </h1>
          <p style={{ color: 'var(--on-surface-variant)', fontSize: 15, lineHeight: 1.6 }}>
            Track your multi-pathway progress and achieve your career milestones in real-time.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexShrink: 0 }}>
          <ProgressRing value={readiness} size={140} stroke={12} color={readiness >= 70 ? emerald : readiness > 0 ? amber : 'rgba(128,128,128,0.3)'} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', fontWeight: 600, textTransform: 'uppercase' }}>Career Readiness</div>
            <div style={{ fontSize: 14, color: readiness >= 70 ? emerald : amber, fontWeight: 800, marginTop: 4 }}>
              {readiness >= 70 ? 'Industry Ready' : readiness > 0 ? 'Improving Fast' : 'Start Journey'}
            </div>
          </div>
        </div>
      </div>

      {/* Continue Learning Hero */}
      {learningData?.continueLesson && (
        <motion.div className="lp-continue-hero dash-fade dash-fade-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ width: 60, height: 60, borderRadius: 14, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 24, flexShrink: 0 }}>
            <FaPlay style={{ marginLeft: 4 }} />
          </div>
          <div className="lp-continue-info">
            <div className="lp-continue-label">Continue Learning</div>
            <div className="lp-continue-title">{learningData.continueLesson.lessonTitle}</div>
            <div className="lp-continue-meta">{learningData.continueLesson.pathName} • {learningData.continueLesson.moduleTitle}</div>
          </div>
          <button className="lp-btn-continue" onClick={() => navigate(`/tutorials?path=${learningData.continueLesson.pathId}`)}>
            Resume Lesson <FaArrowRight />
          </button>
        </motion.div>
      )}

      {/* My Active Pathways */}
      <div className="lp-section-title dash-fade dash-fade-2"><FaCompass style={{ color: purple }} /> My Active Pathways</div>
      <div className="lp-pathways-grid dash-fade dash-fade-2">
        {learningData?.pathways?.length > 0 ? learningData.pathways.map((p, i) => (
          <div key={i} className="lp-pathway-card">
            <div className="lp-glow" style={{ background: p.completionPct >= 70 ? emerald : p.completionPct > 0 ? purple : 'var(--outline-variant)' }} />
            <div className="lp-pw-header">
              <div className="lp-pw-name">{p.name}</div>
              <div className="lp-pw-pct" style={{ color: p.completionPct >= 70 ? emerald : purple }}>{p.completionPct}%</div>
            </div>
            <div className="lp-pw-stats">
              <span><FaGraduationCap /> {p.moduleCount} Modules</span>
              <span><FaCheckCircle /> {p.completedLessons}/{p.totalLessons} Lessons</span>
            </div>
            <div className="lp-progress-track">
              <div className="lp-progress-fill" style={{ width: `${p.completionPct}%`, background: p.completionPct >= 70 ? emerald : purple }} />
            </div>
            <div className="lp-pw-module">
              Current: <strong>{p.currentModule || 'Completed!'}</strong>
            </div>
            <div className="lp-pw-actions">
              <button className="lp-btn-continue" onClick={() => navigate(`/tutorials?path=${p._id}`)}>
                {p.completionPct === 100 ? 'Review' : 'Continue'} <FaArrowRight />
              </button>
              <button className="lp-btn-unenroll" onClick={() => handleUnenroll(p._id)}>Unenroll</button>
            </div>
          </div>
        )) : (
          <div className="lp-empty glass-card" style={{ gridColumn: '1 / -1' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🚀</div>
            <p>You haven't enrolled in any pathways yet. Choose one to start your journey.</p>
            <button className="lp-empty-btn" onClick={() => navigate('/career-paths')}>Explore Pathways</button>
          </div>
        )}
      </div>

      {/* Main Grid: Charts & Goals */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 32 }} className="dash-fade dash-fade-3">
        <div className="glass-card" style={{ gridColumn: 'span 1' }}>
          <div className="dash-section-title"><FaChartPie style={{ color: strokeColor }} /> Skill Radar</div>
          {skills.length > 0 && latestScore ? (
            <div style={{ height: 220 }}><Radar data={radarData} options={radarOpts} /></div>
          ) : (
            <div className="text-muted" style={{ padding: '40px 0', textAlign: 'center', fontSize: 13 }}>
              {skills.length > 0 ? <Link to="/test" style={{ color: strokeColor, fontWeight: 700 }}>Take aptitude test →</Link> : 'Enroll in a path to see radar'}
            </div>
          )}
        </div>

        <div className="glass-card" style={{ gridColumn: 'span 2' }}>
          <div className="dash-section-title"><FaChartPie style={{ color: emerald }} /> Skill Proficiency</div>
          {skills.length > 0 && latestScore ? (
            <div style={{ height: 220 }}><Bar data={barData} options={barOpts} /></div>
          ) : (
            <div className="text-muted" style={{ padding: '40px 0', textAlign: 'center', fontSize: 13 }}>
              {skills.length > 0 ? <Link to="/test" style={{ color: strokeColor, fontWeight: 700 }}>Take aptitude test to see proficiency →</Link> : 'Enroll in a path to view chart.'}
            </div>
          )}
        </div>

        <div className="glass-card">
          <div className="dash-section-title"><FaBolt style={{ color: '#38bdf8' }} /> Daily Goals</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {goals.map((g, i) => (
              <Link key={i} to={g.link} style={{ textDecoration: 'none' }}>
                <div className="dash-goal-item">
                  {g.done ? <FaCheckCircle style={{ color: emerald, fontSize: 16, flexShrink: 0 }} /> : <FaRegCircle style={{ color: 'var(--on-surface-variant)', fontSize: 16, flexShrink: 0 }} />}
                  <span style={{ fontSize: 13, fontWeight: 600, color: g.done ? emerald : 'var(--on-surface)' }}>{g.label}</span>
                </div>
              </Link>
            ))}
          </div>
          <div style={{ marginTop: 12, height: 6, borderRadius: 4, background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${(goalsCompleted / goals.length) * 100}%`, background: 'linear-gradient(90deg, #6366f1, #4edea2)', borderRadius: 4, transition: 'width 0.6s' }} />
          </div>
        </div>

        <div className="glass-card">
          <div className="dash-section-title"><FaTrophy style={{ color: amber }} /> Achievements</div>
          {learningData?.badges?.length > 0 ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {learningData.badges.map((b, i) => <span key={i} className="dash-badge">🏅 {b.replace(/_/g, ' ')}</span>)}
            </div>
          ) : <div className="text-muted" style={{ fontSize: 13, textAlign: 'center', padding: '20px 0' }}>Complete lessons to earn badges!</div>}
        </div>

        <div className="glass-card">
          <div className="dash-section-title"><FaBriefcase style={{ color: '#38bdf8' }} /> Recent Activity</div>
          <div style={{ maxHeight: 200, overflowY: 'auto' }}>
            {learningData?.pathways?.filter(p => p.completionPct > 0).map((p, i) => (
              <div key={i} className="dash-activity-item">
                <FaCompass style={{ color: emerald, marginTop: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--on-surface)' }}>{p.name} Progress</div>
                  <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>{p.completionPct}% Complete</div>
                </div>
              </div>
            ))}
            {latestScore && (
              <div className="dash-activity-item">
                <FaClipboardList style={{ color: '#a78bfa', marginTop: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--on-surface)' }}>Aptitude test</div>
                  <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>{latestScore.score}/{latestScore.total} Score</div>
                </div>
              </div>
            )}
            {!latestScore && learningData?.pathways?.every(p => p.completionPct === 0) && (
              <div className="text-muted" style={{ fontSize: 13, textAlign: 'center', padding: '20px 0' }}>No activity yet.</div>
            )}
          </div>
        </div>
      </div>

      {/* Explore More Courses */}
      <div className="lp-section-title dash-fade dash-fade-4"><FaChalkboardTeacher style={{ color: '#38bdf8' }} /> Explore More Courses</div>
      <div className="lp-explore-scroll dash-fade dash-fade-4">
        {explorePaths.map((p, i) => (
          <div key={i} className="lp-explore-card">
            <div className="lp-explore-name">{p.name}</div>
            <div className="lp-explore-desc">{p.description}</div>
            <div className="lp-explore-footer">
              <div className="lp-explore-students">👥 {p.enrollmentCount} enrolled</div>
              <button className="lp-btn-enroll" onClick={() => handleEnroll(p._id)}>Enroll Now</button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="dash-fade dash-fade-5" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14, marginTop: 32 }}>
        {[
          { icon: <FaCompass />, label: 'Career Paths', desc: 'Manage Pathways', to: '/career-paths', color: purple },
          { icon: <FaFileAlt />, label: 'Resume Analyzer', desc: 'ATS Optimization', to: '/resume-analyzer', color: amber },
          { icon: <FaRobot />, label: 'Mock Interview', desc: 'AI Coaching', to: '/interview-select', color: emerald },
          { icon: <FaChartPie />, label: 'Recommendations', desc: 'Smart Insights', to: '/recommendations', color: '#f472b6' },
          { icon: <FaChalkboardTeacher />, label: 'Tutorials', desc: 'Active Lessons', to: '/tutorials', color: '#38bdf8' },
          { icon: <FaClipboardList />, label: 'Aptitude Test', desc: 'Skill Validation', to: '/test', color: '#a78bfa' },
        ].map((q, i) => (
          <Link key={i} to={q.to} className="dash-quick-link" style={{ flexDirection: 'column', textAlign: 'center', padding: '18px 14px', gap: 8 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: `${q.color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: q.color, fontSize: 16 }}>{q.icon}</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{q.label}</div>
            <div style={{ fontSize: 11, color: 'var(--on-surface-variant)' }}>{q.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
