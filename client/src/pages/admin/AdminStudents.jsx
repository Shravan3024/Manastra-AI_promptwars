import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../../utils/api';
import { FaSearch, FaChevronLeft, FaChevronRight, FaTimes } from 'react-icons/fa';

export default function AdminStudents() {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(null);

  const load = async (p = 1, q = search) => {
    setLoading(true);
    try {
      const d = await apiFetch(`/admin/students?page=${p}&limit=15&search=${encodeURIComponent(q)}`);
      setStudents(d.students || []);
      setTotal(d.total || 0);
      setPages(d.pages || 1);
      setPage(d.page || 1);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load(1, search);
  };

  const openDetail = async (id) => {
    setSelected(id);
    try {
      const d = await apiFetch(`/admin/students/${id}`);
      setDetail(d);
    } catch (err) { console.error(err); }
  };

  return (
    <div className="adm-cmd">
      {/* Header */}
      <div className="adm-page-header">
        <div>
          <h2>Student Management</h2>
          <p>{total} students registered</p>
        </div>
        <form onSubmit={handleSearch} className="adm-search-form">
          <FaSearch className="adm-search-icon" />
          <input placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        </form>
      </div>

      {/* Table */}
      <motion.div className="adm-table-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <table className="adm-table">
          <thead>
            <tr>
              <th>Student</th><th>Email</th><th>Career Path</th><th>Latest Score</th><th>Interviews</th><th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}><td colSpan={6}><div className="adm-skeleton" /></td></tr>
              ))
            ) : students.length === 0 ? (
              <tr><td colSpan={6} className="adm-no-data">No students found</td></tr>
            ) : students.map((s, i) => (
              <motion.tr key={s._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                className="adm-table-row" onClick={() => openDetail(s._id)}>
                <td>
                  <div className="adm-user-cell">
                    <div className="adm-user-avatar">{s.name?.charAt(0)}</div>
                    <span>{s.name}</span>
                  </div>
                </td>
                <td className="adm-cell-muted">{s.email}</td>
                <td>{s.selectedPath?.name || <span className="adm-cell-muted">Not selected</span>}</td>
                <td>
                  {s.latestScore ? (
                    <span className={`adm-score-badge ${s.latestScore.pct >= 70 ? 'green' : s.latestScore.pct >= 40 ? 'yellow' : 'red'}`}>
                      {s.latestScore.pct}%
                    </span>
                  ) : <span className="adm-cell-muted">—</span>}
                </td>
                <td>{s.interviewCount || 0}</td>
                <td className="adm-cell-muted">{new Date(s.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="adm-pagination">
          <button disabled={page <= 1} onClick={() => load(page - 1)}><FaChevronLeft /></button>
          <span>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => load(page + 1)}><FaChevronRight /></button>
        </div>
      )}

      {/* Detail Drawer */}
      {selected && detail && (
        <motion.div className="adm-drawer-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={() => setSelected(null)}>
          <motion.div className="adm-drawer" initial={{ x: 400 }} animate={{ x: 0 }} transition={{ type: 'spring', damping: 25 }} onClick={e => e.stopPropagation()}>
            <button className="adm-drawer-close" onClick={() => setSelected(null)}><FaTimes /></button>
            <div className="adm-drawer-header">
              <div className="adm-drawer-avatar">{detail.student?.name?.charAt(0)}</div>
              <h3>{detail.student?.name}</h3>
              <p>{detail.student?.email}</p>
              <p className="adm-drawer-path">{detail.student?.selectedPath?.name || 'No path selected'}</p>
            </div>

            <div className="adm-drawer-section">
              <h4>Test History</h4>
              {(detail.scores || []).length === 0 ? <p className="adm-cell-muted">No tests taken</p> :
                detail.scores.slice(0, 10).map((s, i) => (
                  <div key={i} className="adm-drawer-row">
                    <span>{s.careerPath?.name || 'Test'}</span>
                    <span className={`adm-score-badge ${s.total > 0 && (s.score / s.total) >= 0.7 ? 'green' : 'yellow'}`}>
                      {s.score}/{s.total}
                    </span>
                  </div>
                ))}
            </div>

            <div className="adm-drawer-section">
              <h4>Interview Sessions</h4>
              {(detail.sessions || []).length === 0 ? <p className="adm-cell-muted">No interviews</p> :
                detail.sessions.slice(0, 10).map((s, i) => (
                  <div key={i} className="adm-drawer-row">
                    <span>{s.jobRole} ({s.difficulty})</span>
                    <span className="adm-score-badge green">{s.avgScore}/10</span>
                  </div>
                ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
