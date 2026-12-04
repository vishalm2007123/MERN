const mongoose = require('mongoose');
const Task = require('../model/task');

const VALID_PRIORITIES = ['Low', 'Medium', 'High'];
const VALID_STATUSES = ['Pending', 'In Progress', 'Completed'];

function getTaskFields(body) {
  const {
    title,
    description,
    summary,
    employee,
    priority,
    dueDate,
    status,
    attachmentUrl,
    attachmentName,
  } = body ?? {};

  if (
    typeof title !== 'string' ||
    title.trim().length < 3 ||
    typeof description !== 'string' ||
    !description.trim() ||
    typeof employee !== 'string' ||
    !employee.trim() ||
    !VALID_PRIORITIES.includes(priority) ||
    typeof dueDate !== 'string' ||
    !dueDate.trim() ||
    !VALID_STATUSES.includes(status)
  ) {
    return null;
  }

  return {
    title: title.trim(),
    description: description.trim(),
    summary: typeof summary === 'string' ? summary.trim() : '',
    employee: employee.trim(),
    priority,
    dueDate: dueDate.trim(),
    status,
    attachmentUrl: typeof attachmentUrl === 'string' ? attachmentUrl.trim() : '',
    attachmentName: typeof attachmentName === 'string' ? attachmentName.trim() : '',
  };
}

function sendServerError(res, error) {
  console.error('Task request failed:', error);
  return res.status(500).json({ message: 'An unexpected server error occurred.' });
}

async function getTasks(_req, res) {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });
    return res.status(200).json(tasks);
  } catch (error) {
    return sendServerError(res, error);
  }
}

async function getTaskById(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task ID.' });
  }

  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    return res.status(200).json(task);
  } catch (error) {
    return sendServerError(res, error);
  }
}

async function createTask(req, res) {
  const fields = getTaskFields(req.body);
  if (!fields) {
    return res.status(400).json({
      message: 'Valid title (min 3 chars), description, employee, priority, dueDate, and status are required.',
    });
  }

  try {
    const task = await Task.create(fields);
    return res.status(201).json(task);
  } catch (error) {
    return sendServerError(res, error);
  }
}

async function updateTask(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task ID.' });
  }

  const fields = getTaskFields(req.body);
  if (!fields) {
    return res.status(400).json({
      message: 'Valid title (min 3 chars), description, employee, priority, dueDate, and status are required.',
    });
  }

  try {
    const task = await Task.findByIdAndUpdate(req.params.id, fields, {
      new: true,
      runValidators: true,
    });
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    return res.status(200).json(task);
  } catch (error) {
    return sendServerError(res, error);
  }
}

async function deleteTask(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task ID.' });
  }

  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found.' });
    }
    return res.status(200).json({ message: 'Task deleted successfully.' });
  } catch (error) {
    return sendServerError(res, error);
  }
}

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
};
