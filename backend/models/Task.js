const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    status: {
      type: String,
      enum: ['todo', 'in-progress', 'in-review', 'done'],
      default: 'todo',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    type: {
      type: String,
      enum: ['bug', 'feature', 'task', 'improvement'],
      default: 'task',
    },
    assignee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    storyPoints: {
      type: Number,
      default: 0,
    },
    comments: [
      {
        text: { type: String, required: true },
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    taskNumber: {
      type: Number,
    },
  },
  { timestamps: true }
);

// Auto-generate task number per project
taskSchema.pre('save', async function (next) {
  if (this.isNew) {
    const Task = mongoose.model('Task');
    const count = await Task.countDocuments({ project: this.project });
    this.taskNumber = count + 1;
  }
  next();
});

module.exports = mongoose.model('Task', taskSchema);
