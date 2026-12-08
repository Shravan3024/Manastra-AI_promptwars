import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../../utils/api';

export default function AdminContent() {
  const [tutorials, setTutorials] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    apiFetch('/admin/content')
      .then(d => { setTutorials(d.tutorials || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000); // 30s refresh
    return () => clearInterval(interval);
  }, []);

  const totalEnrolled = tutorials.reduce((a, t) => a + (t.enrollCount || 0), 0);
  const totalCompleted = tutorials.reduce((a, t) => a + (t.completedCount || 0), 0);

  return (
    <div className="adm-cmd">
      <div className="adm-page-header"><div><h2>Content Management</h2><p>{tutorials.length} tutorials available</p></div></div>

      <div className="adm-metrics" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {[
          { label: 'Total Tutorials', value: tutorials.length, color: '#4F7CFF', icon: '📚' },
          { label: 'Total Enrollments', value: totalEnrolled, color: '#8B5CF6', icon: '👥' },
          { label: 'Completions', value: totalCompleted, color: '#4edea2', icon: '✅' },
        ].map((c, i) => (
          <motion.div key={i} className="adm-metric-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <div className="adm-mc-glow" style={{ background: c.color }} />
            <div className="adm-mc-header"><span className="adm-mc-icon">{c.icon}</span><span className="adm-mc-label">{c.label}</span></div>
            <div className="adm-mc-value" style={{ color: c.color }}>{c.value}</div>
          </motion.div>
        ))}
      </div>

      <motion.div className="adm-table-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <table className="adm-table">
          <thead><tr><th>Tutorial</th><th>Category</th><th>Enrolled</th><th>Completed</th><th>Rate</th><th>Created</th></tr></thead>
          <tbody>
            {loading ? Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={6}><div className="adm-skeleton" /></td></tr>) :
             tutorials.length === 0 ? <tr><td colSpan={6} className="adm-no-data">No tutorials found</td></tr> :
             tutorials.map((t, i) => {
              const rate = t.enrollCount > 0 ? Math.round((t.completedCount / t.enrollCount) * 100) : 0;
              return (
                <motion.tr key={t._id} className="adm-table-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                  <td style={{ fontWeight: 600 }}>{t.title || t.name || 'Untitled'}</td>
                  <td className="adm-cell-muted">{t.category || '—'}</td>
                  <td>{t.enrollCount}</td>
                  <td>{t.completedCount}</td>
                  <td><span className={`adm-score-badge ${rate >= 60 ? 'green' : rate >= 30 ? 'yellow' : 'red'}`}>{rate}%</span></td>
                  <td className="adm-cell-muted">{new Date(t.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
