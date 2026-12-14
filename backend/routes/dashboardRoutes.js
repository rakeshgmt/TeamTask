const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const {
  getAdminDashboard,
  getEmployeeDashboard,
} = require("../controllers/dashboardController");

const router = express.Router();

router.use(authMiddleware);

router.get("/admin", requireRole("admin"), getAdminDashboard);
router.get("/employee", requireRole("employee", "admin"), getEmployeeDashboard);

module.exports = router;
