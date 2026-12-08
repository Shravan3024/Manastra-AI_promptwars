import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../../utils/api';
import { useTheme } from '../../context/ThemeContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminResume() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { theme } = useTheme();

  useEffect(() => {
    apiFetch('/admin/students?limit=100')
      .then(d => { setStudents((d.students || []).filter(s => s.profileCompleted)); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const profileComplete = students.filter(s => s.profileCompleted).length;
  const withSkills = students.filter(s => s.skills && s.skills.length > 0).length;

  // Skill frequency
  const skillCount = {};
  students.forEach(s => {
    if (s.skills) {
      const arr = typeof s.skills === 'string' ? s.skills.split(',').map(x => x.trim()).filter(Boolean) : [];
      arr.forEach(sk => { skillCount[sk] = (skillCount[sk] || 0) + 1; });
    }
  });
  const skillData = Object.entries(skillCount).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([name, count]) => ({ name, count }));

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
      <div className="adm-page-header"><div><h2>Resume Analytics</h2><p>Profile completion & skill insights</p></div></div>

      <div className="adm-metrics" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {[
          { label: 'Profiles Completed', value: profileComplete, color: '#4edea2', icon: '✅' },
          { label: 'With Skills Listed', value: withSkills, color: '#4F7CFF', icon: '💡' },
          { label: 'Unique Skills Found', value: Object.keys(skillCount).length, color: '#8B5CF6', icon: '🧩' },
        ].map((c, i) => (
          <motion.div key={i} className="adm-metric-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <div className="adm-mc-glow" style={{ background: c.color }} />
            <div className="adm-mc-header"><span className="adm-mc-icon">{c.icon}</span><span className="adm-mc-label">{c.label}</span></div>
            <div className="adm-mc-value" style={{ color: c.color }}>{c.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="adm-charts-row">
        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ flex: 2 }}>
          <h3>Top Skills Across Resumes</h3>
          <p className="adm-chart-sub">Most frequently listed skills by students</p>
          {skillData.length > 0 ? (
            <ResponsiveContainer width="100%" height={Math.max(280, skillData.length * 35)}>
              <BarChart data={skillData} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={tickStyle} axisLine={false} tickLine={false} width={140} interval={0} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="count" fill="#4F7CFF" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="adm-no-data">No skill data available</p>}
        </motion.div>

        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h3>📊 Resume Insights</h3>
          <div className="adm-insights-list">
            {[
              { icon: '📝', text: `${profileComplete} students have completed their profiles`, type: 'success' },
              { icon: '💼', text: `${withSkills} students have listed technical skills`, type: 'success' },
              { icon: '⚠️', text: `${students.length - withSkills} profiles missing skills section`, type: 'warning' },
              { icon: '🎯', text: `Most popular skill: ${skillData[0]?.name || 'N/A'}`, type: 'success' },
            ].map((ins, i) => (
              <div key={i} className={`adm-insight adm-insight-${ins.type}`}>
                <span className="adm-insight-icon">{ins.icon}</span><span>{ins.text}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
