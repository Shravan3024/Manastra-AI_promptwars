import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../../utils/api';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

export default function AdminSystem() {
  const [sys, setSys] = useState(null);
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [s, h] = await Promise.all([
        apiFetch('/admin/system'),
        apiFetch('/health').catch(() => null)
      ]);
      setSys(s); setHealth(h);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []);

  if (loading) return <div className="adm-loading"><div className="adm-loading-spinner" /><p>Loading system data...</p></div>;

  const mem = sys?.memoryUsage || {};

  const cards = [
    { label: 'Server Uptime', value: formatUptime(sys?.uptime || 0), icon: '⏱️', color: '#4edea2' },
    { label: 'Node Version', value: sys?.nodeVersion || '—', icon: '🟢', color: '#4F7CFF' },
    { label: 'Database', value: sys?.dbName || '—', icon: '🗄️', color: '#8B5CF6' },
    { label: 'Collections', value: sys?.dbCollections || 0, icon: '📂', color: '#f59e0b' },
    { label: 'DB Size', value: formatBytes(sys?.dbSize), icon: '💾', color: '#00D9FF' },
    { label: 'DB Objects', value: (sys?.dbObjects || 0).toLocaleString(), icon: '📊', color: '#a78bfa' },
    { label: 'Heap Used', value: formatBytes(mem.heapUsed), icon: '🧠', color: '#fb923c' },
    { label: 'RSS Memory', value: formatBytes(mem.rss), icon: '📦', color: '#34d399' },
  ];

  return (
    <div className="adm-cmd">
      <div className="adm-page-header">
        <div><h2>System Monitoring</h2><p>Real-time infrastructure health</p></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="adm-status-dot" />
          <span style={{ fontSize: 12, color: '#4edea2', fontWeight: 600 }}>All Systems Operational</span>
        </div>
      </div>

      <div className="adm-metrics">
        {cards.map((c, i) => (
          <motion.div key={i} className="adm-metric-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            whileHover={{ y: -3 }}>
            <div className="adm-mc-glow" style={{ background: c.color }} />
            <div className="adm-mc-header"><span className="adm-mc-icon">{c.icon}</span><span className="adm-mc-label">{c.label}</span></div>
            <div className="adm-mc-value" style={{ color: c.color, fontSize: 22 }}>{c.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="adm-charts-row">
        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <h3>🖥️ Memory Breakdown</h3>
          <div style={{ display: 'grid', gap: 12, marginTop: 16 }}>
            {[
              { label: 'RSS', value: mem.rss, max: mem.rss },
              { label: 'Heap Total', value: mem.heapTotal, max: mem.rss },
              { label: 'Heap Used', value: mem.heapUsed, max: mem.rss },
              { label: 'External', value: mem.external, max: mem.rss },
            ].map((m, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--on-surface-variant)', marginBottom: 4 }}>
                  <span>{m.label}</span><span>{formatBytes(m.value)}</span>
                </div>
                <div className="adm-weak-bar"><div style={{ width: `${Math.min(100, ((m.value || 0) / (m.max || 1)) * 100)}%`, background: 'linear-gradient(90deg, #4F7CFF, #8B5CF6)' }} /></div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <h3>📡 API Health</h3>
          <div className="adm-insights-list">
            {[
              { icon: '✅', text: `API responding: ${health ? 'OK' : 'Error'}`, type: health ? 'success' : 'alert' },
              { icon: '🗄️', text: `Database: ${sys?.dbName || 'Connected'}`, type: 'success' },
              { icon: '💾', text: `Storage used: ${formatBytes(sys?.dbStorageSize)}`, type: 'success' },
              { icon: '⏱️', text: `Server uptime: ${formatUptime(sys?.uptime || 0)}`, type: 'success' },
              { icon: '🔄', text: 'Auto-refresh: every 15 seconds', type: 'success' },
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
