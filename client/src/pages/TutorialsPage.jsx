import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import { FaCheckCircle, FaPlayCircle, FaChevronDown, FaChevronUp, FaGraduationCap, FaLock, FaExclamationTriangle, FaTimes, FaTrophy, FaArrowLeft } from 'react-icons/fa';

function extractYT(url) {
  const m = url?.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/|live\/))([\w-]{11})/i);
  return m ? m[1] : '';
}

export default function TutorialsPage() {
  const [params] = useSearchParams();
  const pathId = params.get('path');
  const { theme } = useTheme();
  const isLight = theme === 'light';

  const [careerName, setCareerName] = useState('');
  const [resolvedPathId, setResolvedPathId] = useState(pathId || null);
  const [coursePack, setCoursePack] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedModules, setExpandedModules] = useState({});
  const [activeVideo, setActiveVideo] = useState(null);

  // Assessment State
  const [assessmentStatus, setAssessmentStatus] = useState(null);
  const [showAssessment, setShowAssessment] = useState(false);
  const [assessmentLoading, setAssessmentLoading] = useState(false);
  const [assessmentQuestions, setAssessmentQuestions] = useState([]);
  const [assessmentAnswers, setAssessmentAnswers] = useState({});
  const [assessmentResult, setAssessmentResult] = useState(null);

  useEffect(() => { load(); }, [pathId]);

  const load = async () => {
    setLoading(true);
    try {
      let id = pathId;
      if (!id) {
        const p = await apiFetch('/users/profile');
        id = p.user?.selectedPath?._id || p.user?.selectedPath;
      }
      if (!id) { setLoading(false); return; }
      setResolvedPathId(id);

      let careerData;
      try {
        careerData = await apiFetch(`/careers/${id}`);
      } catch {
        setResolvedPathId(null);
        setLoading(false);
        return;
      }
      setCareerName(careerData.career?.name || '');

      const [packData, progressData, statusData] = await Promise.all([
        apiFetch(`/tutorials/course-pack/${id}`),
        apiFetch(`/tutorials/progress/${id}`),
        apiFetch(`/tutorials/assessment/status/${id}`)
      ]);

      setCoursePack(packData.coursePack);
      setCompletedLessons(progressData.completedLessons || []);
      setAssessmentStatus(statusData);

      if (packData.coursePack?.modules?.length > 0) {
        setExpandedModules({ 0: true });
      }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const toggleModule = (idx) => {
    setExpandedModules(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const markComplete = async (lessonId, lessonTitle, moduleTitle) => {
    if (!lessonId || completedLessons.includes(lessonId)) return;
    try {
      const data = await apiFetch('/tutorials/progress', {
        method: 'POST',
        body: JSON.stringify({ pathId: resolvedPathId, lessonId })
      });
      setCompletedLessons(data.completedLessons);
      
      // Track real-time activity for XP and Streak
      await apiFetch('/tutorials/track-activity', {
        method: 'POST',
        body: JSON.stringify({ 
          pathId: resolvedPathId, 
          lessonId, 
          lessonTitle, 
          moduleTitle, 
          action: 'complete' 
        })
      });
    } catch (err) { console.error(err); }
  };

  const toggleLesson = async (lessonId) => {
    try {
      const data = await apiFetch('/tutorials/progress', {
        method: 'POST',
        body: JSON.stringify({ pathId: resolvedPathId, lessonId })
      });
      setCompletedLessons(data.completedLessons);
    } catch (err) { console.error(err); }
  };

  const playLesson = async (lesson, modTitle) => {
    if (activeVideo && activeVideo.id !== lesson.id) {
      // Don't auto-complete on play anymore, better to let user mark it
      // but we do want to track it as the "last lesson accessed"
    }
    setActiveVideo(lesson);
    
    // Track access only (not completion) to update "Continue Learning" on dashboard
    try {
      await apiFetch('/tutorials/track-activity', {
        method: 'POST',
        body: JSON.stringify({ 
          pathId: resolvedPathId, 
          lessonId: lesson.id, 
          lessonTitle: lesson.title, 
          moduleTitle: modTitle, 
          action: 'access' 
        })
      });
    } catch (err) { console.error(err); }
  };

  const startAssessment = async () => {
    setShowAssessment(true);
    setAssessmentLoading(true);
    setAssessmentResult(null);
    setAssessmentAnswers({});
    try {
      const data = await apiFetch(`/tutorials/assessment/questions/${resolvedPathId}`);
      if (data.questions) {
        setAssessmentQuestions(data.questions);
      } else {
        setAssessmentResult({ error: data.error || 'Failed to load questions' });
      }
    } catch (err) {
      setAssessmentResult({ error: err.message });
    } finally {
      setAssessmentLoading(false);
    }
  };

  const submitAssessment = async () => {
    if (Object.keys(assessmentAnswers).length < assessmentQuestions.length) {
      alert("Please answer all questions before submitting.");
      return;
    }
    setAssessmentLoading(true);
    try {
      const formattedAnswers = [];
      for (let i = 0; i < assessmentQuestions.length; i++) {
        formattedAnswers.push(assessmentAnswers[i]);
      }
      
      const data = await apiFetch('/tutorials/assessment/submit', {
        method: 'POST',
        body: JSON.stringify({
          pathId: resolvedPathId,
          answers: formattedAnswers,
          questions: assessmentQuestions
        })
      });
      setAssessmentResult(data);
      const statusData = await apiFetch(`/tutorials/assessment/status/${resolvedPathId}`);
      setAssessmentStatus(statusData);
    } catch (err) {
      setAssessmentResult({ error: err.message });
    } finally {
      setAssessmentLoading(false);
    }
  };

  const resetCourse = async () => {
    try {
      await apiFetch(`/tutorials/assessment/reset/${resolvedPathId}`, { method: 'POST' });
      await load();
    } catch (err) {
      console.error(err);
    }
  };

  const totalLessons = coursePack?.modules?.reduce((sum, m) => sum + (m.lessons?.length || 0), 0) || 0;
  const completedCount = completedLessons.length;
  let overallPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;
  if (overallPercent === 100 && (!assessmentStatus || !assessmentStatus.passed)) {
    overallPercent = 99;
  }

  if (loading) return <div className="loading-screen text-accent font-black">Syncing Learning Pathways...</div>;

  if (!resolvedPathId) {
    return (
      <div className="page-container text-center">
        <h2 className="text-accent">No pathway selected</h2>
        <p className="text-muted" style={{ marginTop: 12 }}>Please select a career pathway to start learning.</p>
        <Link to="/career-paths" className="btn-cta" style={{ marginTop: 24, display: 'inline-block' }}>Explore Career Pathways</Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Back to Dashboard */}
      <div style={{ marginBottom: 24 }}>
        <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--on-surface-variant)', textDecoration: 'none', fontSize: 14, fontWeight: 600 }}>
          <FaArrowLeft /> Back to Dashboard
        </Link>
      </div>

      {/* Header */}
      <div className="glass-card" style={{ marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="text-accent" style={{ fontSize: 28, fontWeight: 900, marginBottom: 4 }}>
            <FaGraduationCap style={{ marginRight: 10 }} />{careerName}
          </h1>
          <p className="text-muted" style={{ fontSize: 14 }}>
            {totalLessons} lessons across {coursePack?.modules?.length || 0} modules • AI-Generated Path
          </p>
          
          {assessmentStatus?.locked && (
            <div style={{ marginTop: 12, padding: '12px 16px', background: 'rgba(220, 38, 38, 0.1)', color: '#dc2626', borderRadius: 8, display: 'inline-flex', alignItems: 'center', gap: 12 }}>
              <FaLock size={20} />
              <div>
                <div style={{ fontWeight: 700 }}>Path Locked</div>
                <div style={{ fontSize: 13 }}>Failed attempts limit reached. You must reset to retry.</div>
              </div>
              <button onClick={resetCourse} className="btn-cta" style={{ padding: '6px 12px', fontSize: 13, marginLeft: 16 }}>Reset Course</button>
            </div>
          )}

          {!assessmentStatus?.locked && overallPercent === 99 && (
            <div style={{ marginTop: 16 }}>
              <button onClick={startAssessment} className="btn-cta" style={{ background: 'linear-gradient(90deg, #6366f1, #4edea2)', border: 'none', padding: '10px 24px' }}>
                Certification Assessment
              </button>
              <div style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 8 }}>
                Complete the final assessment to unlock your certification badge.
              </div>
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: 'var(--on-surface-variant)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Path Completion</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: assessmentStatus?.passed ? '#4edea2' : '#6366f1' }}>
            {overallPercent}%
          </div>
          <div style={{ width: 180, height: 6, borderRadius: 4, background: 'rgba(128,128,128,0.1)', overflow: 'hidden', marginTop: 6 }}>
            <div style={{ height: '100%', width: `${overallPercent}%`, borderRadius: 4, background: assessmentStatus?.passed ? '#4edea2' : 'linear-gradient(90deg, #6366f1, #4edea2)', transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }} />
          </div>
        </div>
      </div>

      {/* Active Video Player */}
      {activeVideo && (
        <div className="glass-card" style={{ marginBottom: 24, padding: 0, overflow: 'hidden', border: '1px solid rgba(99,102,241,0.2)' }}>
          <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
            <iframe
              src={`https://www.youtube.com/embed/${extractYT(activeVideo.videoUrl)}?autoplay=1`}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
              allowFullScreen
              allow="autoplay"
              title={activeVideo.title}
            />
          </div>
          <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ color: 'var(--on-surface)', marginBottom: 4, fontSize: 18, fontWeight: 800 }}>{activeVideo.title}</h3>
              <p style={{ color: 'var(--on-surface-variant)', fontSize: 14 }}>{activeVideo.description}</p>
            </div>
            {!completedLessons.includes(activeVideo.id) && (
              <button 
                className="btn-cta" 
                onClick={() => markComplete(activeVideo.id, activeVideo.title, coursePack.modules.find(m => m.lessons.some(l => l.id === activeVideo.id)).title)}
                style={{ background: emerald }}
              >
                Mark Completed
              </button>
            )}
          </div>
        </div>
      )}

      {/* Modules Accordion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {coursePack?.modules?.map((mod, idx) => {
          const isExpanded = expandedModules[idx];
          const modLessons = mod.lessons || [];
          const modCompleted = modLessons.filter(l => completedLessons.includes(l.id)).length;
          const modPercent = modLessons.length > 0 ? Math.round((modCompleted / modLessons.length) * 100) : 0;

          return (
            <div className="glass-card module-accordion" key={idx} style={{ padding: 0 }}>
              <div className="module-header" onClick={() => toggleModule(idx)} style={{ padding: '16px 20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 12,
                    background: modPercent === 100
                      ? 'linear-gradient(135deg, #6366f1, #4edea2)'
                      : (isLight ? 'rgba(70,72,212,0.1)' : 'rgba(163,166,255,0.1)'),
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: modPercent === 100 ? '#fff' : (isLight ? '#4648D4' : '#a3a6ff'),
                    fontWeight: 900, fontSize: 16
                  }}>
                    {modPercent === 100 ? '✓' : idx + 1}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: 'var(--on-surface)', fontSize: 17 }}>{mod.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--on-surface-variant)', fontWeight: 600 }}>
                      {modCompleted}/{modLessons.length} lessons • {modPercent}%
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 80, height: 5, borderRadius: 3, background: 'rgba(128,128,128,0.1)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${modPercent}%`, borderRadius: 3, background: modPercent === 100 ? '#4edea2' : '#6366f1', transition: 'width 0.4s' }} />
                  </div>
                  {isExpanded ? <FaChevronUp size={14} color="var(--on-surface-variant)" /> : <FaChevronDown size={14} color="var(--on-surface-variant)" />}
                </div>
              </div>

              {isExpanded && modLessons.map((lesson) => {
                const isDone = completedLessons.includes(lesson.id);
                const isPlaying = activeVideo?.id === lesson.id;
                return (
                  <div className="lesson-item" key={lesson.id} style={{ 
                    padding: '14px 20px', 
                    background: isPlaying ? (isLight ? 'rgba(99,102,241,0.06)' : 'rgba(99,102,241,0.1)') : undefined,
                    borderTop: `1px solid ${isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16
                  }}>
                    <div
                      className={`lesson-check ${isDone ? 'completed' : ''}`}
                      onClick={(e) => { e.stopPropagation(); toggleLesson(lesson.id); }}
                      style={{ 
                        width: 22, height: 22, borderRadius: 6, 
                        border: `2px solid ${isDone ? '#4edea2' : (isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.2)')}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#4edea2', cursor: 'pointer', flexShrink: 0,
                        background: isDone ? 'rgba(78,222,162,0.1)' : 'transparent'
                      }}
                    >
                      {isDone && <FaCheckCircle size={12} />}
                    </div>
                    <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => playLesson(lesson, mod.title)}>
                      <div style={{ 
                        fontWeight: 700, 
                        color: isPlaying ? '#6366f1' : 'var(--on-surface)', 
                        fontSize: 15, 
                        opacity: isDone ? 0.6 : 1 
                      }}>
                        {lesson.title}
                      </div>
                      {lesson.description && (
                        <div style={{ fontSize: 13, color: 'var(--on-surface-variant)', marginTop: 2 }}>{lesson.description}</div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                      <FaPlayCircle
                        size={22}
                        color={isPlaying ? '#6366f1' : 'var(--on-surface-variant)'}
                        style={{ cursor: 'pointer' }}
                        onClick={() => playLesson(lesson, mod.title)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Assessment Modal (Preserved existing logic but stylized) */}
      {showAssessment && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.85)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, backdropFilter: 'blur(8px)' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: 800, maxHeight: '90vh', display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden', background: isLight ? '#fff' : '#111827', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ padding: '24px', borderBottom: `1px solid ${isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ color: 'var(--on-surface)', margin: 0, fontSize: 22, fontWeight: 900 }}>Curriculum Assessment</h2>
              <button onClick={() => setShowAssessment(false)} style={{ background: 'none', border: 'none', color: 'var(--on-surface-variant)', cursor: 'pointer' }}><FaTimes size={20} /></button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
              {assessmentLoading ? (
                <div style={{ textAlign: 'center', padding: '60px 0' }}>
                  <div className="loading-screen" style={{ position: 'relative', height: 'auto', background: 'none' }}>Syncing AI Questions...</div>
                </div>
              ) : assessmentResult ? (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  {assessmentResult.passed ? (
                    <FaTrophy size={64} color="#f59e0b" style={{ marginBottom: 20 }} />
                  ) : <FaExclamationTriangle size={64} color="#dc2626" style={{ marginBottom: 20 }} />}
                  <h2 style={{ color: 'var(--on-surface)', fontSize: 32, fontWeight: 900, marginBottom: 8 }}>
                    {assessmentResult.passed ? 'Pathway Certified!' : 'Assessment Failed'}
                  </h2>
                  <div style={{ fontSize: 64, fontWeight: 900, color: assessmentResult.passed ? '#4edea2' : '#dc2626', marginBottom: 20 }}>
                    {assessmentResult.score}%
                  </div>
                  <p style={{ color: 'var(--on-surface-variant)', fontSize: 17, marginBottom: 40, maxWidth: 500, margin: '0 auto 40px' }}>{assessmentResult.message}</p>
                  <button onClick={() => { setShowAssessment(false); if (assessmentResult.locked) load(); }} className="btn-cta" style={{ padding: '14px 40px' }}>Close</button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                  {assessmentQuestions.map((q, idx) => (
                    <div key={idx} style={{ background: isLight ? '#f9fafb' : 'rgba(255,255,255,0.03)', padding: 24, borderRadius: 16, border: '1px solid rgba(128,128,128,0.1)' }}>
                      <div style={{ fontWeight: 800, color: 'var(--on-surface)', marginBottom: 20, fontSize: 17, lineHeight: 1.5 }}>
                        <span style={{ color: '#6366f1', marginRight: 12 }}>{idx + 1}.</span> {q.q}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {q.options.map((opt, oIdx) => (
                          <label key={oIdx} style={{ 
                            display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', 
                            padding: '16px 20px', borderRadius: 12, 
                            background: assessmentAnswers[idx] === oIdx ? (isLight ? 'rgba(99,102,241,0.08)' : 'rgba(99,102,241,0.15)') : 'transparent',
                            border: `2px solid ${assessmentAnswers[idx] === oIdx ? '#6366f1' : (isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)')}`,
                            transition: 'all 0.2s'
                          }}>
                            <input 
                              type="radio" 
                              name={`q-${idx}`} 
                              checked={assessmentAnswers[idx] === oIdx}
                              onChange={() => setAssessmentAnswers(prev => ({ ...prev, [idx]: oIdx }))}
                              style={{ width: 18, height: 18, cursor: 'pointer', accentColor: '#6366f1' }}
                            />
                            <span style={{ color: 'var(--on-surface)', fontSize: 15, fontWeight: assessmentAnswers[idx] === oIdx ? 700 : 500 }}>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!assessmentLoading && !assessmentResult && (
              <div style={{ padding: '20px 24px', borderTop: `1px solid ${isLight ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.1)'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: isLight ? '#fff' : '#111827' }}>
                <div style={{ color: 'var(--on-surface-variant)', fontSize: 15, fontWeight: 700 }}>
                  Completion: {Object.keys(assessmentAnswers).length} / {assessmentQuestions.length}
                </div>
                <button 
                  onClick={submitAssessment} 
                  className="btn-cta" 
                  disabled={Object.keys(assessmentAnswers).length < assessmentQuestions.length}
                  style={{ opacity: Object.keys(assessmentAnswers).length < assessmentQuestions.length ? 0.5 : 1, padding: '12px 32px' }}
                >
                  Submit for Certification
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
