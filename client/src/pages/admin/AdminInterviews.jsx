import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../../utils/api';
import { useTheme } from '../../context/ThemeContext';
import { FaSearch, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

export default function AdminInterviews() {
  const [sessions, setSessions] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const d = await apiFetch(`/admin/interviews?page=${p}&limit=15${search ? `&role=${encodeURIComponent(search)}` : ''}`);
      setSessions(d.sessions || []); setTotal(d.total || 0); setPages(d.pages || 1); setPage(d.page || 1);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  // Aggregate for charts
  const roleStats = {};
  sessions.forEach(s => {
    if (!roleStats[s.jobRole]) roleStats[s.jobRole] = { count: 0, totalScore: 0 };
    roleStats[s.jobRole].count++;
    roleStats[s.jobRole].totalScore += (s.avgScore || 0);
  });
  const roleChartData = Object.entries(roleStats).map(([role, d]) => ({ role, sessions: d.count, avgScore: Math.round((d.totalScore / d.count) * 10) / 10 }));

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
      <div className="adm-page-header">
        <div><h2>Interview Management</h2><p>{total} total interview sessions</p></div>
        <form onSubmit={e => { e.preventDefault(); load(1); }} className="adm-search-form">
          <FaSearch className="adm-search-icon" />
          <input placeholder="Filter by job role..." value={search} onChange={e => setSearch(e.target.value)} />
        </form>
      </div>

      {/* Stats Row */}
      <div className="adm-charts-row">
        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h3>Performance by Role</h3>
          <p className="adm-chart-sub">Average AI score per job role</p>
          {roleChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={roleChartData}>
                <XAxis dataKey="role" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="avgScore" fill="#4F7CFF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="adm-no-data">No data</p>}
        </motion.div>

        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="adm-metrics" style={{ gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="adm-metric-card" style={{ padding: '14px' }}>
              <div className="adm-mc-label">Total Sessions</div>
              <div className="adm-mc-value" style={{ color: '#4F7CFF', fontSize: 28 }}>{total}</div>
            </div>
            <div className="adm-metric-card" style={{ padding: '14px' }}>
              <div className="adm-mc-label">Avg Score</div>
              <div className="adm-mc-value" style={{ color: '#4edea2', fontSize: 28 }}>
                {sessions.length > 0 ? (Math.round(sessions.reduce((a, s) => a + (s.avgScore || 0), 0) / sessions.length * 10) / 10) : 0}/10
              </div>
            </div>
            <div className="adm-metric-card" style={{ padding: '14px' }}>
              <div className="adm-mc-label">Unique Roles</div>
              <div className="adm-mc-value" style={{ color: '#8B5CF6', fontSize: 28 }}>{Object.keys(roleStats).length}</div>
            </div>
            <div className="adm-metric-card" style={{ padding: '14px' }}>
              <div className="adm-mc-label">Avg Questions</div>
              <div className="adm-mc-value" style={{ color: '#f59e0b', fontSize: 28 }}>
                {sessions.length > 0 ? Math.round(sessions.reduce((a, s) => a + (s.questionCount || 0), 0) / sessions.length) : 0}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Table */}
      <motion.div className="adm-table-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <table className="adm-table">
          <thead><tr><th>Student</th><th>Job Role</th><th>Difficulty</th><th>Questions</th><th>Avg Score</th><th>Date</th></tr></thead>
          <tbody>
            {loading ? Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={6}><div className="adm-skeleton" /></td></tr>) :
             sessions.length === 0 ? <tr><td colSpan={6} className="adm-no-data">No interviews found</td></tr> :
             sessions.map((s, i) => (
              <motion.tr key={s._id} className="adm-table-row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                <td><div className="adm-user-cell"><div className="adm-user-avatar">{s.userName?.charAt(0) || '?'}</div><span>{s.userName}</span></div></td>
                <td>{s.jobRole}</td>
                <td><span className={`adm-diff-badge ${s.difficulty}`}>{s.difficulty}</span></td>
                <td>{s.questionCount}</td>
                <td><span className={`adm-score-badge ${s.avgScore >= 7 ? 'green' : s.avgScore >= 4 ? 'yellow' : 'red'}`}>{Math.round(s.avgScore * 10) / 10}/10</span></td>
                <td className="adm-cell-muted">{new Date(s.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {pages > 1 && (
        <div className="adm-pagination">
          <button disabled={page <= 1} onClick={() => load(page - 1)}><FaChevronLeft /></button>
          <span>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => load(page + 1)}><FaChevronRight /></button>
        </div>
      )}
    </div>
  );
}
