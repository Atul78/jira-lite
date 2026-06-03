import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderKanban, ChevronDown, Trello, ListTodo, Plus } from 'lucide-react';
import API from '../../utils/api';
import './Sidebar.css';

export default function Sidebar({ isOpen }) {
  const [projects, setProjects] = useState([]);
  const [expandedProjects, setExpandedProjects] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/projects').then(({ data }) => setProjects(data)).catch(() => {});
  }, []);

  if (!isOpen) return null;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">JL</div>
        <span className="logo-text">Jira Lite</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        <NavLink to="/projects" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FolderKanban size={18} />
          <span>Projects</span>
        </NavLink>
      </nav>

      <div className="sidebar-section">
        <button className="section-header" onClick={() => setExpandedProjects(!expandedProjects)}>
          <span>YOUR PROJECTS</span>
          <ChevronDown size={14} className={expandedProjects ? 'rotated' : ''} />
        </button>

        {expandedProjects && (
          <div className="project-list">
            {projects.slice(0, 6).map((p) => (
              <div key={p._id} className="project-item">
                <div
                  className="project-item-header"
                  onClick={() => navigate(`/projects/${p._id}/board`)}
                >
                  <div className="project-avatar" style={{ background: stringToColor(p.key) }}>
                    {p.key.slice(0, 2)}
                  </div>
                  <span>{p.name}</span>
                </div>
                <div className="project-sub-links">
                  <NavLink to={`/projects/${p._id}/board`} className={({ isActive }) => isActive ? 'active' : ''}>
                    <Trello size={12} /> Board
                  </NavLink>
                  <NavLink to={`/projects/${p._id}/backlog`} className={({ isActive }) => isActive ? 'active' : ''}>
                    <ListTodo size={12} /> Backlog
                  </NavLink>
                </div>
              </div>
            ))}
            <button className="create-project-btn" onClick={() => navigate('/projects')}>
              <Plus size={14} /> Create Project
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

function stringToColor(str) {
  const colors = ['#0052CC', '#6554C0', '#00875A', '#FF5630', '#FF8B00', '#36B37E'];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}
