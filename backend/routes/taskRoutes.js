const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  assignTask,
  updateTaskStatus,
} = require('../controllers/taskController');

// Use M8 authMiddleware when available; otherwise fall back to JWT + role check
let authMod = {};
try {
  authMod = require('../middleware/authMiddleware');
} catch (_) {
  authMod = {};
}

const protect =
  authMod.protect ||
  authMod.authenticate ||
  (typeof authMod === 'function' ? authMod : null) ||
  ((req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Not authorized, token missing' });
    }
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
      req.user = decoded;
      next();
    } catch (err) {
      return res.status(401).json({ success: false, message: 'Not authorized, invalid token' });
    }
  });

const authorizeRoles = (...roles) => {
  if (typeof authMod.authorize === 'function') return authMod.authorize(...roles);
  if (typeof authMod.authorizeRoles === 'function') return authMod.authorizeRoles(...roles);
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: insufficient permissions',
      });
    }
    next();
  };
};

router.use(protect);

router.post('/', authorizeRoles('admin'), createTask);
router.get('/', authorizeRoles('admin', 'employee'), getAllTasks);
router.get('/:id', authorizeRoles('admin', 'employee'), getTaskById);
router.put('/:id', authorizeRoles('admin'), updateTask);
router.delete('/:id', authorizeRoles('admin'), deleteTask);
router.patch('/:id/assign', authorizeRoles('admin'), assignTask);
router.patch('/:id/status', authorizeRoles('admin', 'employee'), updateTaskStatus);

module.exports = router;
