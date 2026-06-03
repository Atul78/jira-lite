import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderKanban, CheckSquare, Clock, AlertCircle } from 'lucide-react';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, inProgress: 0, done: 0, high: 0 });

  useEffect(() => {
    const load = async () => {
      try {
        const { data: proj } = await API.get('/projects');
        setProjects(proj);

        if (proj.length > 0) {
          const taskPromises = proj.slice(0, 3).map(p =>
            API.get(`/tasks?project=${p._id}`).then(r => r.data)
          );
          const allTasks = (await Promise.all(taskPromises)).flat();
          setRecentTasks(allTasks.slice(0, 8));

          setStats({
            total: allTasks.length,
            inProgress: allTasks.filter(t => t.status === 'in-progress').length,
            done: allTasks.filter(t => t.status === 'done').length,
            high: allTasks.filter(t => t.priority === 'high' || t.priority === 'critical').length,
          });
        }
      } catch (e) {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="page-loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Good day, {user?.name?.split(' ')[0]}! 👋</h1>
        <p>Here's what's happening across your projects.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue"><FolderKanban size={20} /></div>
          <div><div className="stat-value">{projects.length}</div><div className="stat-label">Projects</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange"><Clock size={20} /></div>
          <div><div className="stat-value">{stats.inProgress}</div><div className="stat-label">In Progress</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green"><CheckSquare size={20} /></div>
          <div><div className="stat-value">{stats.done}</div><div className="stat-label">Completed</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red"><AlertCircle size={20} /></div>
          <div><div className="stat-value">{stats.high}</div><div className="stat-label">High Priority</div></div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dash-section">
          <div className="section-title">Recent Projects</div>
          {projects.length === 0 ? (
            <div className="empty-state">
              <p>No projects yet.</p>
              <button className="btn-primary" onClick={() => navigate('/projects')}>
                Create your first project
              </button>
            </div>
          ) : (
            <div className="projects-list">
              {projects.slice(0, 5).map(p => (
                <div key={p._id} className="project-card" onClick={() => navigate(`/projects/${p._id}/board`)}>
                  <div className="project-card-key">{p.key}</div>
                  <div>
                    <div className="project-card-name">{p.name}</div>
                    <div className="project-card-desc">{p.description || 'No description'}</div>
                  </div>
                  <span className={`badge badge-${p.status}`}>{p.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dash-section">
          <div className="section-title">Recent Tasks</div>
          {recentTasks.length === 0 ? (
            <div className="empty-state"><p>No tasks yet.</p></div>
          ) : (
            <div className="tasks-list">
              {recentTasks.map(t => (
                <div key={t._id} className="task-row">
                  <div className="task-row-left">
                    <span className={`badge badge-${t.type}`}>{t.type}</span>
                    <span className="task-row-title">{t.title}</span>
                  </div>
                  <div className="task-row-right">
                    <span className={`badge badge-${t.priority}`}>{t.priority}</span>
                    <span className={`badge badge-${t.status}`}>{t.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
