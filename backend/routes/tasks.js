const express = require('express');
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @GET /api/tasks?project=projectId - Get all tasks for a project
router.get('/', protect, async (req, res) => {
  try {
    const { project, status, priority, assignee } = req.query;
    const filter = {};

    if (project) filter.project = project;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignee) filter.assignee = assignee;

    const tasks = await Task.find(filter)
      .populate('assignee', 'name email')
      .populate('reporter', 'name email')
      .populate('project', 'name key')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @POST /api/tasks - Create new task
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, project, status, priority, type, assignee, dueDate, storyPoints } = req.body;

    const task = await Task.create({
      title,
      description,
      project,
      status: status || 'todo',
      priority: priority || 'medium',
      type: type || 'task',
      assignee: assignee || null,
      reporter: req.user._id,
      dueDate: dueDate || null,
      storyPoints: storyPoints || 0,
    });

    await task.populate('assignee reporter', 'name email');
    await task.populate('project', 'name key');

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @GET /api/tasks/:id - Get single task
router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name email')
      .populate('reporter', 'name email')
      .populate('project', 'name key')
      .populate('comments.author', 'name email');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @PUT /api/tasks/:id - Update task
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    })
      .populate('assignee', 'name email')
      .populate('reporter', 'name email')
      .populate('project', 'name key');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @DELETE /api/tasks/:id - Delete task
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @POST /api/tasks/:id/comments - Add comment
router.post('/:id/comments', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.comments.push({
      text: req.body.text,
      author: req.user._id,
    });

    await task.save();
    await task.populate('comments.author', 'name email');

    res.status(201).json(task.comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
