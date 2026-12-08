import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../../utils/api';
import { useTheme } from '../../context/ThemeContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminTests() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  useEffect(() => {
    apiFetch('/admin/analytics')
      .then(d => { setAnalytics(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const pathStats = analytics?.pathStats || [];
  const scoreDist = (analytics?.scoreDistribution || []).map(d => {
    const labels = { 0: '0-20%', 20: '20-40%', 40: '40-60%', 60: '60-80%', 80: '80-100%' };
    return { range: labels[d._id] || 'Other', count: d.count };
  });
  const latestTests = analytics?.latestTests || [];
  const topWeak = analytics?.topWeak || [];

  const isLight = theme === 'light';
  const tickStyle = { fill: isLight ? '#64748b' : '#94a3b8', fontSize: 10 };
  const tooltipStyle = {
    background: isLight ? '#fff' : '#0d1425',
    border: `1px solid ${isLight ? 'rgba(0,0,0,0.1)' : 'rgba(79,124,255,0.2)'}`,
    borderRadius: 10, fontSize: 12, color: isLight ? '#111827' : '#fff',
    boxShadow: isLight ? '0 4px 12px rgba(0,0,0,0.05)' : 'none'
  };

  return (
    <div className="adm-cmd">
      <div className="adm-page-header"><div><h2>Test & Assessment Management</h2><p>Aptitude test analytics and insights</p></div></div>

      <div className="adm-charts-row">
        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h3>Average Score by Path</h3>
          <p className="adm-chart-sub">Performance comparison across career paths</p>
          {pathStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={Math.max(220, pathStats.length * 35)}>
              <BarChart data={pathStats} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" domain={[0, 100]} tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={tickStyle} axisLine={false} tickLine={false} width={160} interval={0} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="avgScore" fill="#8B5CF6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="adm-no-data">No data</p>}
        </motion.div>

        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <h3>Score Distribution</h3>
          <p className="adm-chart-sub">How students score overall</p>
          {scoreDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={scoreDist}>
                <XAxis dataKey="range" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="count" fill="#4F7CFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="adm-no-data">No data</p>}
        </motion.div>
      </div>

      <div className="adm-charts-row">
        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <h3>🔥 Weak Topics</h3>
          <div className="adm-weak-list">
            {topWeak.slice(0, 10).map(([topic, count], i) => (
              <div key={i} className="adm-weak-item">
                <span className="adm-weak-rank">#{i + 1}</span>
                <span className="adm-weak-name">{topic.charAt(0).toUpperCase() + topic.slice(1)}</span>
                <div className="adm-weak-bar"><div style={{ width: `${Math.min(100, (count / (topWeak[0]?.[1] || 1)) * 100)}%` }} /></div>
                <span className="adm-weak-count">{count}×</span>
              </div>
            ))}
            {topWeak.length === 0 && <p className="adm-no-data">No data</p>}
          </div>
        </motion.div>

        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h3>⚡ Recent Tests</h3>
          <div className="adm-activity-list">
            {latestTests.slice(0, 8).map((t, i) => {
              const pct = t.total > 0 ? Math.round((t.score / t.total) * 100) : 0;
              return (
                <div key={i} className="adm-activity-item">
                  <div className="adm-act-avatar">{t.user?.name?.charAt(0) || '?'}</div>
                  <div className="adm-act-info">
                    <div className="adm-act-name">{t.user?.name || 'Unknown'}</div>
                    <div className="adm-act-detail">{t.careerPath?.name || 'Test'}</div>
                  </div>
                  <div className={`adm-act-score ${pct >= 70 ? 'green' : pct >= 40 ? 'yellow' : 'red'}`}>{pct}%</div>
                </div>
              );
            })}
            {latestTests.length === 0 && <p className="adm-no-data">No tests yet</p>}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
