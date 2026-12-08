const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Task = require('../models/Task');
const { isMongoReady } = require('../config/db');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'tasks.json');

const ensureStore = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf8');
  }
};

const readLocalTasks = () => {
  ensureStore();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeLocalTasks = (tasks) => {
  ensureStore();
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf8');
};

const createTask = async (data) => {
  if (isMongoReady()) {
    const newTask = new Task(data);
    return await newTask.save();
  }

  const tasks = readLocalTasks();
  const task = {
    _id: crypto.randomBytes(12).toString('hex'),
    title: data.title,
    description: data.description || '',
    completed: Boolean(data.completed),
    priority: data.priority || 'medium',
    dueDate: data.dueDate || null,
  };
  tasks.push(task);
  writeLocalTasks(tasks);
  return task;
};

const getAllTasks = async () => {
  if (isMongoReady()) {
    return await Task.find({});
  }
  return readLocalTasks();
};

const getTaskById = async (id) => {
  if (isMongoReady()) {
    return await Task.findById(id);
  }
  const tasks = readLocalTasks();
  return tasks.find((t) => t._id === id) || null;
};

const updateTask = async (id, data) => {
  if (isMongoReady()) {
    return await Task.findByIdAndUpdate(id, data, { new: true });
  }
  const tasks = readLocalTasks();
  const idx = tasks.findIndex((t) => t._id === id);
  if (idx === -1) return null;
  tasks[idx] = { ...tasks[idx], ...data, _id: tasks[idx]._id };
  writeLocalTasks(tasks);
  return tasks[idx];
};

const deleteTask = async (id) => {
  if (isMongoReady()) {
    return await Task.findByIdAndDelete(id);
  }
  const tasks = readLocalTasks();
  const idx = tasks.findIndex((t) => t._id === id);
  if (idx === -1) return null;
  const [removed] = tasks.splice(idx, 1);
  writeLocalTasks(tasks);
  return removed;
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
