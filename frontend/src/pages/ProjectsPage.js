import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trello, ListTodo, Trash2, X } from 'lucide-react';
import API from '../utils/api';
import toast from 'react-hot-toast';
import './ProjectsPage.css';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', key: '', description: '' });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const { data } = await API.get('/projects');
      setProjects(data);
    } catch (e) { toast.error('Failed to load projects'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.post('/projects', form);
      setProjects([data, ...projects]);
      setShowModal(false);
      setForm({ name: '', key: '', description: '' });
      toast.success('Project created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this project?')) return;
    try {
      await API.delete(`/projects/${id}`);
      setProjects(projects.filter(p => p._id !== id));
      toast.success('Project deleted');
    } catch (e) { toast.error('Failed to delete'); }
  };

  const autoKey = (name) => name.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5) || '';

  if (loading) return <div className="page-loading">Loading projects...</div>;

  return (
    <div className="projects-page">
      <div className="flex-between page-header">
        <div>
          <h1>Projects</h1>
          <p>{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Create Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="empty-full">
          <div className="empty-icon">📋</div>
          <h3>No projects yet</h3>
          <p>Create your first project to get started</p>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Create Project
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map(p => (
            <div key={p._id} className="project-tile">
              <div className="project-tile-header">
                <div className="project-key-badge" style={{ background: stringToColor(p.key) }}>
                  {p.key}
                </div>
                <button className="icon-btn danger" onClick={(e) => handleDelete(p._id, e)}>
                  <Trash2 size={14} />
                </button>
              </div>

              <h3 className="project-tile-name">{p.name}</h3>
              <p className="project-tile-desc">{p.description || 'No description provided.'}</p>

              <div className="project-tile-footer">
                <span className="project-owner">
                  {p.members?.length || 1} member{p.members?.length !== 1 ? 's' : ''}
                </span>
                <div className="project-tile-actions">
                  <button onClick={() => navigate(`/projects/${p._id}/board`)}>
                    <Trello size={13} /> Board
                  </button>
                  <button onClick={() => navigate(`/projects/${p._id}/backlog`)}>
                    <ListTodo size={13} /> Backlog
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Project</h2>
              <button className="icon-btn" onClick={() => setShowModal(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="modal-form">
              <div className="form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value, key: autoKey(e.target.value) })}
                  placeholder="e.g. My Awesome App"
                  required
                />
              </div>
              <div className="form-group">
                <label>Project Key *</label>
                <input
                  type="text"
                  value={form.key}
                  onChange={(e) => setForm({ ...form, key: e.target.value.toUpperCase().slice(0, 5) })}
                  placeholder="e.g. MAA"
                  maxLength={5}
                  required
                />
                <span className="field-hint">Short uppercase identifier (max 5 chars)</span>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What is this project about?"
                  rows={3}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function stringToColor(str) {
  const colors = ['#0052CC', '#6554C0', '#00875A', '#FF5630', '#FF8B00', '#36B37E'];
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}
