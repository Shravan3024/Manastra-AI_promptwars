import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiFetch } from '../../utils/api';

export default function AdminCareerPaths() {
  const [paths, setPaths] = useState([]);
  const [skillsMap, setSkillsMap] = useState({});
  const [expandedPath, setExpandedPath] = useState(null);
  const [newPath, setNewPath] = useState({ name: '', description: '' });
  const [newSkill, setNewSkill] = useState({ skillName: '', category: 'General', weight: 50 });
  const [editPath, setEditPath] = useState(null);
  const [editSkill, setEditSkill] = useState(null);
  const [msg, setMsg] = useState('');

  const load = async () => {
    const d = await apiFetch('/careers').catch(() => null);
    if (d) setPaths(d.careers || []);
  };
  useEffect(() => { load(); }, []);

  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 3000); };

  const addPath = async (e) => {
    e.preventDefault();
    if (!newPath.name.trim()) return;
    await apiFetch('/careers', { method: 'POST', body: JSON.stringify(newPath) });
    setNewPath({ name: '', description: '' }); flash('✅ Career path added!'); load();
  };
  const saveEditPath = async () => {
    if (!editPath) return;
    await apiFetch(`/careers/${editPath._id}`, { method: 'PUT', body: JSON.stringify({ name: editPath.name, description: editPath.description }) });
    setEditPath(null); flash('✅ Updated!'); load();
  };
  const deletePath = async (id) => {
    if (!confirm('Delete this career path?')) return;
    await apiFetch(`/careers/${id}`, { method: 'DELETE' }); flash('🗑 Deleted.'); load();
  };
  const loadSkills = async (pid) => {
    const d = await apiFetch(`/careers/${pid}/skills`).catch(() => null);
    if (d) setSkillsMap(p => ({ ...p, [pid]: d.skills || [] }));
  };
  const toggleSkills = async (pid) => {
    if (expandedPath === pid) { setExpandedPath(null); } else {
      setExpandedPath(pid); setNewSkill({ skillName: '', category: 'General', weight: 50 }); setEditSkill(null); await loadSkills(pid);
    }
  };
  const addSkill = async (pid) => {
    if (!newSkill.skillName.trim()) return;
    await apiFetch(`/careers/${pid}/skills`, { method: 'POST', body: JSON.stringify(newSkill) });
    setNewSkill({ skillName: '', category: 'General', weight: 50 }); flash('✅ Skill added!'); loadSkills(pid);
  };
  const saveEditSkill = async (pid) => {
    if (!editSkill) return;
    await apiFetch(`/careers/skills/${editSkill._id}`, { method: 'PUT', body: JSON.stringify(editSkill) });
    setEditSkill(null); flash('✅ Updated!'); loadSkills(pid);
  };
  const deleteSkill = async (skId, pid) => {
    if (!confirm('Delete this skill?')) return;
    await apiFetch(`/careers/skills/${skId}`, { method: 'DELETE' }); flash('🗑 Deleted.'); loadSkills(pid);
  };

  return (
    <div className="adm-cmd">
      <div className="adm-page-header"><div><h2>Career Path Management</h2><p>{paths.length} career paths configured</p></div></div>

      {msg && <div className="adm-flash">{msg}</div>}

      {/* Add Path */}
      <motion.div className="adm-chart-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 20 }}>
        <h3>➕ Add New Career Path</h3>
        <form onSubmit={addPath} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: 12, marginTop: 12, alignItems: 'end' }}>
          <div><label className="adm-label">Path Name *</label><input className="adm-input" placeholder="e.g. Full Stack Developer" value={newPath.name} onChange={e => setNewPath(p => ({ ...p, name: e.target.value }))} required /></div>
          <div><label className="adm-label">Description</label><input className="adm-input" placeholder="Brief description" value={newPath.description} onChange={e => setNewPath(p => ({ ...p, description: e.target.value }))} /></div>
          <button className="adm-btn-primary" type="submit">+ Add Path</button>
        </form>
      </motion.div>

      {/* Paths Grid */}
      <div className="adm-paths-grid">
        {paths.map((p, i) => (
          <motion.div key={p._id} className="adm-path-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <div className="adm-path-header">
              {editPath?._id === p._id ? (
                <div style={{ flex: 1 }}>
                  <input className="adm-input" value={editPath.name} onChange={e => setEditPath(ep => ({ ...ep, name: e.target.value }))} style={{ marginBottom: 6 }} />
                  <input className="adm-input" value={editPath.description} onChange={e => setEditPath(ep => ({ ...ep, description: e.target.value }))} />
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <button className="adm-btn-sm green" onClick={saveEditPath}>Save</button>
                    <button className="adm-btn-sm" onClick={() => setEditPath(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <div><h4>{p.name}</h4><p className="adm-cell-muted">{p.description?.substring(0, 80)}</p></div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="adm-btn-sm" onClick={() => setEditPath({ _id: p._id, name: p.name, description: p.description || '' })}>✏️</button>
                    <button className="adm-btn-sm" onClick={() => toggleSkills(p._id)}>⚙️ Skills</button>
                    <button className="adm-btn-sm red" onClick={() => deletePath(p._id)}>🗑</button>
                  </div>
                </>
              )}
            </div>

            {expandedPath === p._id && (
              <motion.div className="adm-skills-panel" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px auto', gap: 8, marginBottom: 12, alignItems: 'end' }}>
                  <div><label className="adm-label">Skill Name</label><input className="adm-input" placeholder="e.g. JavaScript" value={newSkill.skillName} onChange={e => setNewSkill(s => ({ ...s, skillName: e.target.value }))} /></div>
                  <div><label className="adm-label">Category</label><input className="adm-input" placeholder="e.g. Frontend" value={newSkill.category} onChange={e => setNewSkill(s => ({ ...s, category: e.target.value }))} /></div>
                  <div><label className="adm-label">Weight</label><input type="number" className="adm-input" min="0" max="100" value={newSkill.weight} onChange={e => setNewSkill(s => ({ ...s, weight: Number(e.target.value) }))} /></div>
                  <button className="adm-btn-primary" onClick={() => addSkill(p._id)}>+ Add</button>
                </div>

                {(skillsMap[p._id] || []).map(sk => (
                  <div key={sk._id} className="adm-skill-row">
                    {editSkill?._id === sk._id ? (
                      <div style={{ display: 'flex', gap: 6, flex: 1, alignItems: 'center' }}>
                        <input className="adm-input" value={editSkill.skillName} onChange={e => setEditSkill(es => ({ ...es, skillName: e.target.value }))} style={{ flex: 1 }} />
                        <input className="adm-input" value={editSkill.category} onChange={e => setEditSkill(es => ({ ...es, category: e.target.value }))} style={{ width: 100 }} />
                        <input type="number" className="adm-input" value={editSkill.weight} onChange={e => setEditSkill(es => ({ ...es, weight: Number(e.target.value) }))} style={{ width: 60 }} />
                        <button className="adm-btn-sm green" onClick={() => saveEditSkill(p._id)}>✓</button>
                        <button className="adm-btn-sm" onClick={() => setEditSkill(null)}>✕</button>
                      </div>
                    ) : (
                      <>
                        <span className="adm-skill-name">{sk.skillName}</span>
                        <span className="adm-cell-muted">{sk.category}</span>
                        <span className="adm-cell-muted">w:{sk.weight}</span>
                        <button className="adm-btn-sm" onClick={() => setEditSkill({ _id: sk._id, skillName: sk.skillName, category: sk.category, weight: sk.weight })}>✏️</button>
                        <button className="adm-btn-sm red" onClick={() => deleteSkill(sk._id, p._id)}>🗑</button>
                      </>
                    )}
                  </div>
                ))}
                {(skillsMap[p._id] || []).length === 0 && <p className="adm-cell-muted">No skills added yet</p>}
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
