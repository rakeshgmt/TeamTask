const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  assignTask,
  updateTaskStatus,
  addAttachment,
  downloadAttachment,
  deleteAttachment,
} = require("../controllers/taskController");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createTask);
router.get("/", getAllTasks);
router.get("/:id", getTaskById);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);
router.patch("/:id/assign", assignTask);
router.patch("/:id/status", updateTaskStatus);
router.post("/:id/attachments", addAttachment);
router.get("/:id/attachments/:attachmentId", downloadAttachment);
router.delete("/:id/attachments/:attachmentId", deleteAttachment);

module.exports = router;
