const express = require("express");
const { register, login, getMe } = require("../controllers/authController");
const { verifyToken, authorizeRoles, isAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.get("/me", verifyToken, getMe);

router.get("/admin-test", verifyToken, isAdmin, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome, admin",
        user: req.user
    });
});

router.get("/staff-test", verifyToken, authorizeRoles("admin", "employee"), (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome, staff member",
        user: req.user
    });
});

module.exports = router;