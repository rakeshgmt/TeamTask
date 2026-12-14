const mongoose = require('mongoose');
const Task = require('../models/Task');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const withUserPopulate = (query) => {
  if (mongoose.models.User) {
    return query
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');
  }
  return query;
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority, assignedTo, dueDate } = req.body;
    if (!title) return res.status(400).json({ message: 'Task title is required' });
    if (assignedTo && !isValidId(assignedTo)) {
      return res.status(400).json({ message: 'Invalid assignedTo user ID' });
    }
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      assignedTo: assignedTo || null,
      createdBy: req.user ? req.user.id : undefined,
      dueDate: dueDate || null,
    });
    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Error creating task', error: error.message });
  }
};

exports.getAllTasks = async (req, res) => {
  try {
    const { status, priority, assignedTo, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) {
      if (!isValidId(assignedTo)) {
        return res.status(400).json({ message: 'Invalid assignedTo user ID' });
      }
      filter.assignedTo = assignedTo;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }
    const tasks = await withUserPopulate(Task.find(filter)).sort({ createdAt: -1 });
    res.status(200).json({ count: tasks.length, tasks });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tasks', error: error.message });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ message: 'Invalid task ID' });
    const task = await withUserPopulate(Task.findById(id));
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.status(200).json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching task', error: error.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ message: 'Invalid task ID' });
    const task = await withUserPopulate(
      Task.findByIdAndUpdate(id, req.body, { new: true, runValidators: true })
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.status(200).json({ message: 'Task updated successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Error updating task', error: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) return res.status(400).json({ message: 'Invalid task ID' });
    const task = await Task.findByIdAndDelete(id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
};

exports.assignTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;
    if (!isValidId(id) || !isValidId(assignedTo)) {
      return res.status(400).json({ message: 'Invalid task ID or user ID' });
    }
    const task = await withUserPopulate(
      Task.findByIdAndUpdate(id, { assignedTo }, { new: true, runValidators: true })
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.status(200).json({ message: 'Task assigned successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Error assigning task', error: error.message });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowedStatuses = ['todo', 'in-progress', 'completed'];
    if (!isValidId(id)) return res.status(400).json({ message: 'Invalid task ID' });
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${allowedStatuses.join(', ')}`,
      });
    }
    const task = await Task.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.status(200).json({ message: 'Task status updated successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Error updating task status', error: error.message });
  }
};
