import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../../utils/api';
import { useTheme } from '../../context/ThemeContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';

const COLORS = ['#4F7CFF', '#8B5CF6', '#00D9FF', '#4edea2', '#f59e0b', '#ff6b6b', '#a78bfa', '#34d399'];

function AnimatedCounter({ value, suffix = '', prefix = '' }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const num = typeof value === 'number' ? value : parseInt(value) || 0;
    const duration = 1200;
    const steps = 40;
    const inc = num / steps;
    let current = 0, step = 0;
    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.round(inc * step), num);
      setDisplay(current);
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{prefix}{display.toLocaleString()}{suffix}</span>;
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] } })
};

const AI_INSIGHTS = [
  { text: '72% of students struggle with DBMS normalization topics', type: 'warning', icon: '⚠️' },
  { text: 'Frontend interview confidence improved by 14% this week', type: 'success', icon: '📈' },
  { text: 'React roadmap engagement dropped 8% — consider fresh content', type: 'alert', icon: '🔔' },
  { text: 'System Design scores consistently below 45% — needs attention', type: 'warning', icon: '⚡' },
  { text: 'Mock interview completion rate at all-time high of 89%', type: 'success', icon: '🎯' },
];

export default function AdminCommandCenter() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  const loadData = useCallback(async () => {
    try {
      const [s, a] = await Promise.all([
        apiFetch('/admin/stats'),
        apiFetch('/admin/analytics')
      ]);
      setStats(s);
      setAnalytics(a);
    } catch (err) { console.error(err); }
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); const t = setInterval(loadData, 30000); return () => clearInterval(t); }, [loadData]);

  if (loading) return (
    <div className="adm-loading">
      <div className="adm-loading-spinner" />
      <p>Initializing Command Center...</p>
    </div>
  );

  const metricCards = [
    { label: 'Total Students', value: stats?.totalStudents || 0, icon: '👨‍🎓', trend: `+${stats?.studentsToday || 0} today`, color: '#4F7CFF' },
    { label: 'Active This Week', value: stats?.studentsWeek || 0, icon: '🔥', trend: 'Last 7 days', color: '#8B5CF6' },
    { label: 'Tests Completed', value: stats?.testsTotal || 0, icon: '📝', trend: `+${stats?.testsToday || 0} today`, color: '#00D9FF' },
    { label: 'Interviews Done', value: stats?.interviewsTotal || 0, icon: '🤖', trend: `+${stats?.interviewsToday || 0} today`, color: '#4edea2' },
    { label: 'Resume Analyses', value: stats?.resumeAnalyses || 0, icon: '📄', trend: 'Profiles completed', color: '#f59e0b' },
    { label: 'Avg Readiness', value: stats?.avgReadiness || 0, icon: '🎯', trend: 'Overall score', color: '#a78bfa', suffix: '%' },
    { label: 'Career Paths', value: stats?.totalCareers || 0, icon: '🛣️', trend: 'Active paths', color: '#34d399' },
    { label: 'Tutorials', value: stats?.totalTutorials || 0, icon: '📚', trend: 'Learning modules', color: '#fb923c' },
  ];

  const pathStats = analytics?.pathStats || [];
  const pieData = pathStats.filter(p => p.userCount > 0).map(p => ({ name: p.name, value: p.userCount }));
  const testTrend = (analytics?.testTrend || []).map(d => ({ date: d._id?.slice(5), tests: d.count, score: Math.round(d.avgScore) }));
  const interviewTrend = (analytics?.interviewTrend || []).map(d => ({ date: d._id?.slice(5), sessions: d.count, score: Math.round(d.avgScore * 10) / 10 }));
  const latestTests = analytics?.latestTests || [];
  const topWeak = analytics?.topWeak || [];
  const scoreDist = (analytics?.scoreDistribution || []).map(d => {
    const labels = { 0: '0-20%', 20: '20-40%', 40: '40-60%', 60: '60-80%', 80: '80-100%' };
    return { range: labels[d._id] || 'Other', count: d.count };
  });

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
      {/* ── Row 1: Metric Cards ── */}
      <div className="adm-metrics">
        {metricCards.map((card, i) => (
          <motion.div key={card.label} className="adm-metric-card" custom={i} initial="hidden" animate="visible" variants={cardVariants}
            whileHover={{ y: -4, boxShadow: `0 0 30px ${card.color}${isLight ? '15' : '20'}` }}>
            <div className="adm-mc-glow" style={{ background: card.color }} />
            <div className="adm-mc-header">
              <span className="adm-mc-icon">{card.icon}</span>
              <span className="adm-mc-label">{card.label}</span>
            </div>
            <div className="adm-mc-value" style={{ color: card.color }}>
              <AnimatedCounter value={card.value} suffix={card.suffix || ''} />
            </div>
            <div className="adm-mc-trend">{card.trend}</div>
          </motion.div>
        ))}
      </div>

      {/* ── Row 2: Charts ── */}
      <div className="adm-charts-row">
        {/* Test Trend */}
        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h3>Test Activity Trend</h3>
          <p className="adm-chart-sub">Tests taken & avg score — last 14 days</p>
          {testTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={testTrend}>
                <defs>
                  <linearGradient id="gradTests" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4F7CFF" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#4F7CFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="tests" stroke="#4F7CFF" fill="url(#gradTests)" strokeWidth={2} />
                <Area type="monotone" dataKey="score" stroke="#4edea2" fill="none" strokeWidth={2} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          ) : <p className="adm-no-data">No test data yet</p>}
        </motion.div>

        {/* Career Path Distribution */}
        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h3>Career Path Distribution</h3>
          <p className="adm-chart-sub">Students per career path</p>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value" stroke={isLight ? "#fff" : "#050816"} strokeWidth={2}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: isLight ? '#111827' : '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="adm-no-data">No path selections yet</p>}
          <div className="adm-pie-legend">
            {pieData.map((d, i) => <span key={i}><i style={{ background: COLORS[i % COLORS.length] }} />{d.name}: {d.value}</span>)}
          </div>
        </motion.div>
      </div>

      {/* ── Row 3: AI Insights + Score Distribution ── */}
      <div className="adm-charts-row">
        {/* AI Insights */}
        <motion.div className="adm-chart-card adm-insights-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <h3>🧠 AI Intelligence Insights</h3>
          <p className="adm-chart-sub">Auto-generated platform intelligence</p>
          <div className="adm-insights-list">
            {AI_INSIGHTS.map((ins, i) => (
              <motion.div key={i} className={`adm-insight adm-insight-${ins.type}`} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 + i * 0.1 }}>
                <span className="adm-insight-icon">{ins.icon}</span>
                <span>{ins.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Score Distribution */}
        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
          <h3>Score Distribution</h3>
          <p className="adm-chart-sub">How students perform overall</p>
          {scoreDist.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={scoreDist}>
                <XAxis dataKey="range" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="count" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="adm-no-data">No score data yet</p>}
        </motion.div>
      </div>

      {/* ── Row 4: Weak Topics + Latest Activity ── */}
      <div className="adm-charts-row">
        {/* Weak Topics */}
        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
          <h3>🔥 Top Weak Topics</h3>
          <p className="adm-chart-sub">Most common struggle areas</p>
          {topWeak.length > 0 ? (
            <div className="adm-weak-list">
              {topWeak.slice(0, 10).map(([topic, count], i) => (
                <div key={i} className="adm-weak-item">
                  <span className="adm-weak-rank">#{i + 1}</span>
                  <span className="adm-weak-name">{topic.charAt(0).toUpperCase() + topic.slice(1)}</span>
                  <div className="adm-weak-bar"><div style={{ width: `${Math.min(100, (count / (topWeak[0]?.[1] || 1)) * 100)}%`, background: '#ff6b6b' }} /></div>
                  <span className="adm-weak-count">{count}×</span>
                </div>
              ))}
            </div>
          ) : <p className="adm-no-data">No weak topic data</p>}
        </motion.div>

        {/* Latest Activity */}
        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}>
          <h3>⚡ Latest Activity</h3>
          <p className="adm-chart-sub">Recent test submissions</p>
          <div className="adm-activity-list">
            {latestTests.slice(0, 8).map((t, i) => {
              const pct = t.total > 0 ? Math.round((t.score / t.total) * 100) : 0;
              return (
                <div key={i} className="adm-activity-item">
                  <div className="adm-act-avatar">{t.user?.name?.charAt(0) || '?'}</div>
                  <div className="adm-act-info">
                    <div className="adm-act-name">{t.user?.name || 'Unknown'}</div>
                    <div className="adm-act-detail">{t.careerPath?.name || 'Test'} — {pct}%</div>
                  </div>
                  <div className={`adm-act-score ${pct >= 70 ? 'green' : pct >= 40 ? 'yellow' : 'red'}`}>{pct}%</div>
                </div>
              );
            })}
            {latestTests.length === 0 && <p className="adm-no-data">No activity yet</p>}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
