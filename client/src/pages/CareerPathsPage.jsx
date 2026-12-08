import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import { FaCheckCircle, FaBookOpen, FaExternalLinkAlt, FaTimesCircle, FaCompass } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';

export default function CareerPathsPage() {
  const [paths, setPaths] = useState([]);
  const [enrolledPaths, setEnrolledPaths] = useState([]);
  const [selectedPathId, setSelectedPathId] = useState(null);
  const [skills, setSkills] = useState([]);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [actingOn, setActingOn] = useState(null);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const { theme } = useTheme();
  const navigate = useNavigate();
  const isLight = theme === 'light';

  useEffect(() => {
    loadPaths();
  }, []);

  const loadPaths = async () => {
    try {
      const [pathData, profileData] = await Promise.all([
        apiFetch('/careers'),
        apiFetch('/users/profile')
      ]);
      setPaths(pathData.careers || []);
      const enrolled = profileData.user?.enrolledPaths || [];
      setEnrolledPaths(enrolled.map(p => p._id || p));
      
      const currentPath = profileData.user?.selectedPath?._id || profileData.user?.selectedPath;
      if (currentPath) {
        setSelectedPathId(currentPath);
        loadSkillsFor(currentPath);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadSkillsFor = async (pathId) => {
    setLoadingSkills(true);
    try {
      const data = await apiFetch(`/careers/${pathId}/skills`);
      setSkills(data.skills || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSkills(false);
    }
  };

  const enrollInPath = async (pathId) => {
    if (enrolledPaths.length >= 3) {
      setShowLimitModal(true);
      return;
    }
    setActingOn(pathId);
    try {
      await apiFetch('/users/enroll-path', {
        method: 'POST',
        body: JSON.stringify({ pathId })
      });
      loadPaths();
    } catch (err) {
      alert(err.message);
    } finally {
      setActingOn(null);
    }
  };

  const unenrollFromPath = async (pathId) => {
    if (!window.confirm('Are you sure you want to unenroll? Your progress will be saved but this pathway will be removed from your active list.')) return;
    setActingOn(pathId);
    try {
      await apiFetch(`/users/unenroll-path/${pathId}`, { method: 'DELETE' });
      loadPaths();
      if (selectedPathId === pathId) {
        setSelectedPathId(null);
        setSkills([]);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setActingOn(null);
    }
  };

  const setActivePath = async (pathId) => {
    setActingOn(pathId);
    try {
      await apiFetch('/users/select-path', {
        method: 'PUT',
        body: JSON.stringify({ pathId })
      });
      setSelectedPathId(pathId);
      loadSkillsFor(pathId);
    } catch (err) {
      alert(err.message);
    } finally {
      setActingOn(null);
    }
  };

  const selectedPathName = paths.find(p => p._id === selectedPathId)?.name || '';

  return (
    <div className="page-container">
      <AnimatePresence>
        {showLimitModal && (
          <div className="lp-modal-overlay" onClick={() => setShowLimitModal(false)}>
            <motion.div className="lp-modal" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={e => e.stopPropagation()}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>⚡</div>
              <h3>Enrollment Limit Reached</h3>
              <p>To ensure high learning quality, we limit active pathways to 3. Unenroll from one to start another.</p>
              <button className="lp-modal-btn" onClick={() => setShowLimitModal(false)}>Understood</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <h1 className="text-accent" style={{ fontSize: 36, fontWeight: 900, marginBottom: 12 }}>
          Career Pathway Ecosystem
        </h1>
        <p className="text-muted" style={{ fontSize: 16, maxWidth: 600, margin: '0 auto' }}>
          Select up to 3 active pathways to build your real-time learning dashboard.
          <span style={{ display: 'block', marginTop: 8, fontWeight: 700, color: isLight ? '#4648D4' : '#a3a6ff' }}>
            {enrolledPaths.length}/3 Pathways Enrolled
          </span>
        </p>
      </div>

      {/* Career Path Cards */}
      <div className="bento-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
        {paths.map(p => {
          const isEnrolled = enrolledPaths.includes(p._id);
          const isSelected = selectedPathId === p._id;
          const isActing = actingOn === p._id;
          
          return (
            <div
              className="glass-card"
              key={p._id}
              style={{
                gridColumn: 'span 1',
                position: 'relative',
                border: isSelected ? `2px solid ${isLight ? 'rgba(70,72,212,0.8)' : 'rgba(163,166,255,0.8)'}` : (isEnrolled ? `1px solid ${isLight ? 'rgba(70,72,212,0.3)' : 'rgba(163,166,255,0.3)'}` : undefined),
                transform: isSelected ? 'scale(1.02)' : 'none',
                transition: 'all 0.3s ease'
              }}
            >
              {isEnrolled && (
                <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 8 }}>
                  <FaCheckCircle color={isLight ? '#4648D4' : '#a3a6ff'} size={20} title="Enrolled" />
                  {isSelected && <FaCompass color={isLight ? '#4648D4' : '#a3a6ff'} size={20} title="Primary View" />}
                </div>
              )}
              
              <h3 style={{ fontSize: 22, fontWeight: 900, color: 'var(--on-surface)', marginBottom: 8 }}>{p.name}</h3>
              <p style={{ color: 'var(--on-surface-variant)', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>{p.description}</p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {!isEnrolled ? (
                  <button
                    className="btn-cta"
                    style={{ width: '100%', fontSize: 14 }}
                    onClick={() => enrollInPath(p._id)}
                    disabled={isActing}
                  >
                    {isActing ? 'Enrolling...' : 'Enroll Now'}
                  </button>
                ) : (
                  <>
                    {!isSelected && (
                      <button
                        className="btn-cta-outline"
                        style={{ width: '100%', fontSize: 13 }}
                        onClick={() => setActivePath(p._id)}
                        disabled={isActing}
                      >
                        Set as Primary View
                      </button>
                    )}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link 
                        to={`/tutorials?path=${p._id}`} 
                        className="btn-cta" 
                        style={{ flex: 2, fontSize: 13, textAlign: 'center', textDecoration: 'none' }}
                      >
                        Start Learning
                      </Link>
                      <button
                        className="btn-cta-outline"
                        style={{ flex: 1, fontSize: 13, borderColor: '#ff6b6b', color: '#ff6b6b' }}
                        onClick={() => unenrollFromPath(p._id)}
                        disabled={isActing}
                      >
                        <FaTimesCircle />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Skills Section */}
      {selectedPathId && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: 64 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <h2 className="text-accent" style={{ fontSize: 28, fontWeight: 900, marginBottom: 8 }}>
                Curriculum: {selectedPathName}
              </h2>
              <p className="text-muted" style={{ fontSize: 15 }}>
                Master these industry-standard skills to become job-ready in this field.
              </p>
            </div>
            <Link to="/test" className="btn-cta" style={{ padding: '12px 28px' }}>Validate Skills with Test →</Link>
          </div>

          {loadingSkills ? (
            <p className="text-center text-muted" style={{ padding: 60 }}>Fetching skill data...</p>
          ) : (
            <div className="bento-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
              {skills.map(s => (
                <div
                  className="glass-card skill-hover-card"
                  key={s._id}
                  style={{ gridColumn: 'span 1', position: 'relative', overflow: 'hidden' }}
                >
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: 19, fontWeight: 800, color: 'var(--on-surface)' }}>{s.skillName}</div>
                    <div style={{ fontSize: 13, color: isLight ? '#4648D4' : '#a3a6ff', fontWeight: 600, marginTop: 4 }}>{s.category}</div>
                  </div>

                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--on-surface-variant)', marginBottom: 4 }}>
                      <span>Core Importance</span>
                      <span style={{ fontWeight: 800 }}>{s.weight}%</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 4, background: isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${s.weight}%`, borderRadius: 4, background: `linear-gradient(90deg, ${isLight ? '#4648D4' : '#a3a6ff'}, ${isLight ? '#006C49' : '#4edea2'})`, transition: 'width 0.8s ease' }} />
                    </div>
                  </div>

                  <div className="skill-hover-overlay">
                    <Link
                      to={`/tutorials?path=${selectedPathId}`}
                      className="skill-hover-btn"
                      style={{ background: isLight ? '#4648D4' : '#a3a6ff', color: isLight ? '#fff' : '#111' }}
                    >
                      <FaBookOpen style={{ marginRight: 6 }} /> Tutorials
                    </Link>
                    {s.learnMoreUrl && (
                      <a
                        href={s.learnMoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="skill-hover-btn"
                        style={{ background: isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)', color: 'var(--on-surface)' }}
                      >
                        <FaExternalLinkAlt style={{ marginRight: 6 }} /> Docs
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
