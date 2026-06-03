import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { Plus, X } from "lucide-react";
import API from "../utils/api";
import toast from "react-hot-toast";
import "./BoardPage.css";

const COLUMNS = [
  { id: "todo", label: "To Do", color: "#DFE1E6" },
  { id: "in-progress", label: "In Progress", color: "#0052CC" },
  { id: "in-review", label: "In Review", color: "#6554C0" },
  { id: "done", label: "Done", color: "#00875A" },
];

export default function BoardPage() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalStatus, setModalStatus] = useState("todo");
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    type: "task",
    storyPoints: 0,
  });
  const [saving, setSaving] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  const load = useCallback(async () => {
    try {
      const [projRes, tasksRes] = await Promise.all([
        API.get(`/projects/${projectId}`),
        API.get(`/tasks?project=${projectId}`),
      ]);
      setProject(projRes.data);
      setTasks(tasksRes.data);
    } catch (e) {
      toast.error("Failed to load board");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    load();
  }, [load]);

  const getColumnTasks = (status) => tasks.filter((t) => t.status === status);

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) return;

    const newStatus = destination.droppableId;
    setTasks((prev) =>
      prev.map((t) =>
        t._id === draggableId ? { ...t, status: newStatus } : t,
      ),
    );

    try {
      await API.put(`/tasks/${draggableId}`, { status: newStatus });
    } catch (e) {
      toast.error("Failed to update status");
      load();
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await API.post("/tasks", {
        ...form,
        project: projectId,
        status: modalStatus,
      });
      setTasks((prev) => [data, ...prev]);
      setShowModal(false);
      setForm({
        title: "",
        description: "",
        priority: "medium",
        type: "task",
        storyPoints: 0,
      });
      toast.success("Task created!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create task");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTask = async (taskId, e) => {
    e.stopPropagation();
    try {
      await API.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      if (selectedTask?._id === taskId) setSelectedTask(null);
      toast.success("Task deleted");
    } catch (e) {
      toast.error("Failed to delete");
    }
  };

  if (loading) return <div className="page-loading">Loading board...</div>;

  return (
    <div className="board-page">
      <div className="board-header">
        <div>
          <div className="breadcrumb">
            <span>{project?.name}</span> / <span>Board</span>
          </div>
          <h1>Kanban Board</h1>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            setModalStatus("todo");
            setShowModal(true);
          }}
        >
          <Plus size={16} /> Create Task
        </button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board-columns">
          {COLUMNS.map((col) => {
            const colTasks = getColumnTasks(col.id);
            return (
              <div key={col.id} className="board-column">
                <div className="column-header">
                  <div className="column-title-row">
                    <div
                      className="column-dot"
                      style={{ background: col.color }}
                    />
                    <span className="column-title">{col.label}</span>
                    <span className="column-count">{colTasks.length}</span>
                  </div>
                  <button
                    className="icon-btn"
                    onClick={() => {
                      setModalStatus(col.id);
                      setShowModal(true);
                    }}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`column-tasks ${snapshot.isDraggingOver ? "drag-over" : ""}`}
                    >
                      {colTasks.map((task, index) => (
                        <Draggable
                          key={task._id}
                          draggableId={task._id}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`task-card ${snapshot.isDragging ? "dragging" : ""}`}
                              onClick={() => setSelectedTask(task)}
                            >
                              <div className="task-card-top">
                                <span className={`badge badge-${task.type}`}>
                                  {task.type}
                                </span>
                                <button
                                  className="icon-btn tiny"
                                  onClick={(e) => handleDeleteTask(task._id, e)}
                                >
                                  <X size={12} />
                                </button>
                              </div>
                              <div className="task-card-title">
                                {task.title}
                              </div>
                              <div className="task-card-bottom">
                                <span
                                  className={`badge badge-${task.priority}`}
                                >
                                  {task.priority}
                                </span>
                                {task.assignee && (
                                  <div
                                    className="assignee-avatar"
                                    title={task.assignee.name}
                                  >
                                    {task.assignee.name.charAt(0)}
                                  </div>
                                )}
                                {task.storyPoints > 0 && (
                                  <span className="story-points">
                                    {task.storyPoints}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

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
            <form onSubmit={handleCreateTask} className="modal-form">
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
                    <option value="task">Task</option>
                    <option value="bug">Bug</option>
                    <option value="feature">Feature</option>
                    <option value="improvement">Improvement</option>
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
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={modalStatus}
                    onChange={(e) => setModalStatus(e.target.value)}
                  >
                    {COLUMNS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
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

      {/* Task Detail Drawer */}
      {selectedTask && (
        <div
          className="task-drawer-overlay"
          onClick={() => setSelectedTask(null)}
        >
          <div className="task-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <span className="task-key">
                  {selectedTask.project?.key}-{selectedTask.taskNumber}
                </span>
                <h2>{selectedTask.title}</h2>
              </div>
              <button
                className="icon-btn"
                onClick={() => setSelectedTask(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="drawer-body">
              <div className="drawer-badges">
                <span className={`badge badge-${selectedTask.status}`}>
                  {selectedTask.status}
                </span>
                <span className={`badge badge-${selectedTask.priority}`}>
                  {selectedTask.priority}
                </span>
                <span className={`badge badge-${selectedTask.type}`}>
                  {selectedTask.type}
                </span>
              </div>
              {selectedTask.description && (
                <div className="drawer-section">
                  <label>Description</label>
                  <p>{selectedTask.description}</p>
                </div>
              )}
              <div className="drawer-meta">
                <div className="meta-item">
                  <label>Reporter</label>
                  <span>{selectedTask.reporter?.name || "Unknown"}</span>
                </div>
                <div className="meta-item">
                  <label>Assignee</label>
                  <span>{selectedTask.assignee?.name || "Unassigned"}</span>
                </div>
                {selectedTask.storyPoints > 0 && (
                  <div className="meta-item">
                    <label>Story Points</label>
                    <span>{selectedTask.storyPoints}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
