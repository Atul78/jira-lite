import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Plus, X, Trash2, Filter } from "lucide-react";
import API from "../utils/api";
import toast from "react-hot-toast";
import "./BacklogPage.css";

const STATUSES = ["todo", "in-progress", "in-review", "done"];
const PRIORITIES = ["low", "medium", "high", "critical"];
const TYPES = ["task", "bug", "feature", "improvement"];

export default function BacklogPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    type: "task",
    status: "todo",
    storyPoints: 0,
  });
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState({ status: "", priority: "", type: "" });

  const load = useCallback(async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        API.get(`/projects/${projectId}`),
        API.get(`/tasks?project=${projectId}`),
      ]);
      setProject(projRes.data);
      setTasks(tasksRes.data);
    } catch (e) {
      toast.error("Failed to load backlog");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const filteredTasks = tasks.filter((t) => {
    if (filter.status && t.status !== filter.status) return false;
    if (filter.priority && t.priority !== filter.priority) return false;
    if (filter.type && t.type !== filter.type) return false;
    return true;
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.post("/tasks", {
        ...form,
        project: projectId,
      });
      setTasks((prev) => [data, ...prev]);
      setShowModal(false);
      setForm({
        title: "",
        description: "",
        priority: "medium",
        type: "task",
        status: "todo",
        storyPoints: 0,
      });
      toast.success("Task created!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create task");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    setTasks((prev) =>
      prev.map((t) => (t._id === taskId ? { ...t, status: newStatus } : t)),
    );
    try {
      await API.put(`/tasks/${taskId}`, { status: newStatus });
    } catch (e) {
      toast.error("Failed to update");
      load();
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await API.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      toast.success("Task deleted");
    } catch (e) {
      toast.error("Failed to delete");
    }
  };

  if (loading) return <div className="page-loading">Loading backlog...</div>;

  return (
    <div className="backlog-page">
      <div className="backlog-header">
        <div>
          <div className="breadcrumb">{project?.name} / Backlog</div>
          <h1>
            Backlog{" "}
            <span className="task-count">{filteredTasks.length} tasks</span>
          </h1>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Create Task
        </button>
      </div>

      {/* Filters */}
      <div className="backlog-filters">
        <Filter size={14} style={{ color: "var(--text-muted)" }} />
        <select
          value={filter.status}
          onChange={(e) => setFilter({ ...filter, status: e.target.value })}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={filter.priority}
          onChange={(e) => setFilter({ ...filter, priority: e.target.value })}
        >
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={filter.type}
          onChange={(e) => setFilter({ ...filter, type: e.target.value })}
        >
          <option value="">All Types</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        {(filter.status || filter.priority || filter.type) && (
          <button
            className="clear-filter"
            onClick={() => setFilter({ status: "", priority: "", type: "" })}
          >
            <X size={12} /> Clear
          </button>
        )}
      </div>

      {/* Task List */}
      <div className="backlog-list">
        {filteredTasks.length === 0 ? (
          <div
            className="empty-state"
            style={{
              background: "white",
              borderRadius: 8,
              padding: "40px 20px",
            }}
          >
            <p>No tasks found.</p>
            <button className="btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={14} /> Add Task
            </button>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div key={task._id} className="backlog-row">
              <div className="row-left">
                <span className="row-key">
                  {project?.key}-{task.taskNumber}
                </span>
                <span className={`badge badge-${task.type}`}>{task.type}</span>
                <span className="row-title">{task.title}</span>
              </div>
              <div className="row-right">
                <span className={`badge badge-${task.priority}`}>
                  {task.priority}
                </span>
                <select
                  className={`status-select status-${task.status}`}
                  value={task.status}
                  onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {task.assignee && (
                  <div className="mini-avatar" title={task.assignee.name}>
                    {task.assignee.name.charAt(0)}
                  </div>
                )}
                <button
                  className="icon-btn danger"
                  onClick={() => handleDelete(task._id)}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Task Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Task</h2>
              <button className="icon-btn" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="modal-form">
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Task title..."
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the task..."
                  rows={3}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value })
                    }
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Story Points</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.storyPoints}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      storyPoints: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? "Creating..." : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
