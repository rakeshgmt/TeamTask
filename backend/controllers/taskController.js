const mongoose = require('mongoose');
const Task = require('../models/Task');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
const getAuthUserId = (user) => (user && (user._id || user.id) ? String(user._id || user.id) : null);

const withUserPopulate = (query) => {
  if (mongoose.models.User) {
    return query
      .populate('assignedTo', 'name email role')
      .populate('createdBy', 'name email role');
  }
  return query;
};

// Admin: Create Task
exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority, assignedTo, dueDate } = req.body;
    const createdBy = getAuthUserId(req.user);

    if (!createdBy) {
      return res.status(401).json({ success: false, message: 'Authenticated user required' });
    }
    if (!title) {
      return res.status(400).json({ success: false, message: 'Task title is required' });
    }
    if (assignedTo && !isValidId(assignedTo)) {
      return res.status(400).json({ success: false, message: 'Invalid assignedTo user ID' });
    }

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      assignedTo: assignedTo || null,
      createdBy,
      dueDate: dueDate || null,
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: all tasks (+ filters) | Employee: only own assigned tasks
exports.getAllTasks = async (req, res) => {
  try {
    const { status, priority, assignedTo, search } = req.query;
    const filter = {};
    const userId = getAuthUserId(req.user);

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (req.user.role === 'employee') {
      filter.assignedTo = userId;
    } else if (assignedTo) {
      if (!isValidId(assignedTo)) {
        return res.status(400).json({ success: false, message: 'Invalid assignedTo user ID' });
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
    res.status(200).json({
      success: true,
      message: 'Tasks fetched successfully',
      data: { count: tasks.length, tasks },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: any task | Employee: only own assigned task
exports.getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID' });
    }

    const task = await withUserPopulate(Task.findById(id));
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (req.user.role === 'employee') {
      const assignedId = task.assignedTo
        ? String(task.assignedTo._id || task.assignedTo)
        : null;
      if (assignedId !== getAuthUserId(req.user)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view your own assigned tasks.',
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Task fetched successfully',
      data: task,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Update Task
exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID' });
    }

    const updates = { ...req.body };
    delete updates.createdBy; // Prevent overwriting original creator

    if (updates.assignedTo && !isValidId(updates.assignedTo)) {
      return res.status(400).json({ success: false, message: 'Invalid assignedTo user ID' });
    }

    const task = await withUserPopulate(
      Task.findByIdAndUpdate(id, updates, { new: true, runValidators: true })
    );
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Delete Task
exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID' });
    }

    const task = await Task.findByIdAndDelete(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: {},
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Assign Task to Employee
exports.assignTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;
    if (!isValidId(id) || !isValidId(assignedTo)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID or user ID' });
    }

    const task = await withUserPopulate(
      Task.findByIdAndUpdate(id, { assignedTo }, { new: true, runValidators: true })
    );
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Task assigned successfully',
      data: task,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: any task | Employee: only own assigned task
exports.updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const allowedStatuses = ['Pending', 'In Progress', 'Completed'];

    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID' });
    }
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${allowedStatuses.join(', ')}`,
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    if (req.user.role === 'employee') {
      const assignedId = task.assignedTo ? String(task.assignedTo) : null;
      if (assignedId !== getAuthUserId(req.user)) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only update status of your own assigned tasks.',
        });
      }
    }

    task.status = status;
    await task.save();

    res.status(200).json({
      success: true,
      message: 'Task status updated successfully',
      data: task,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
