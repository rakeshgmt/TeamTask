const express = require('express');
const router = express.Router();
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  assignTask,
  updateTaskStatus,
} = require('../controllers/taskController');

router.use(verifyToken);

router.post('/', authorizeRoles('admin'), createTask);
router.get('/', authorizeRoles('admin', 'employee'), getAllTasks);
router.get('/:id', authorizeRoles('admin', 'employee'), getTaskById);
router.put('/:id', authorizeRoles('admin'), updateTask);
router.delete('/:id', authorizeRoles('admin'), deleteTask);
router.patch('/:id/assign', authorizeRoles('admin'), assignTask);
router.patch('/:id/status', authorizeRoles('admin', 'employee'), updateTaskStatus);

module.exports = router;
