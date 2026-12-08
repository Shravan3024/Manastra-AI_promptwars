import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../../utils/api';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const actionIcons = {
  login: '🔐', create: '➕', update: '✏️', delete: '🗑', export: '📤', default: '📋'
};

export default function AdminAudit() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = async (p = 1) => {
    setLoading(true);
    try {
      const d = await apiFetch(`/admin/audit-log?page=${p}&limit=20`);
      setLogs(d.logs || []); setTotal(d.total || 0); setPages(d.pages || 1); setPage(d.page || 1);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const getIcon = (action) => {
    const key = Object.keys(actionIcons).find(k => action?.toLowerCase().includes(k));
    return actionIcons[key] || actionIcons.default;
  };

  return (
    <div className="adm-cmd">
      <div className="adm-page-header"><div><h2>Audit Logs</h2><p>{total} total log entries</p></div></div>

      <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="adm-audit-timeline">
          {loading ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="adm-skeleton" style={{ marginBottom: 12 }} />) :
           logs.length === 0 ? (
            <div className="adm-no-data" style={{ padding: 40, textAlign: 'center' }}>
              <p style={{ fontSize: 32, marginBottom: 8 }}>📋</p>
              <p>No audit logs recorded yet.</p>
              <p className="adm-cell-muted" style={{ fontSize: 12, marginTop: 4 }}>Admin actions will appear here as they happen.</p>
            </div>
          ) :
           logs.map((log, i) => (
            <motion.div key={log._id} className="adm-audit-item" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
              <div className="adm-audit-dot">{getIcon(log.action)}</div>
              <div className="adm-audit-content">
                <div className="adm-audit-action">{log.action}</div>
                {log.target && <div className="adm-audit-target">Target: {log.target}</div>}
                {log.details && <div className="adm-audit-details">{log.details}</div>}
                <div className="adm-audit-meta">
                  <span>{log.user?.name || 'System'}</span>
                  <span>•</span>
                  <span>{new Date(log.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                  {log.ip && <><span>•</span><span>{log.ip}</span></>}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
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
