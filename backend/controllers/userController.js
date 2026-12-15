const mongoose = require("mongoose");
const User = require("../models/user");
const Task = require("../models/Task");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.getUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role && ["admin", "employee"].includes(req.query.role)) {
      filter.role = req.query.role;
    } else {
      filter.role = "employee";
    }

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    const userIds = users.map((user) => user._id);
    const taskStats = await Task.aggregate([
      { $match: { assignedTo: { $in: userIds } } },
      {
        $group: {
          _id: "$assignedTo",
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          activeTasks: {
            $sum: { $cond: [{ $ne: ["$status", "completed"] }, 1, 0] },
          },
        },
      },
    ]);

    const statsByUserId = new Map(
      taskStats.map((item) => [item._id.toString(), item])
    );

    const enrichedUsers = users.map((user) => {
      const stats = statsByUserId.get(user._id.toString());
      return {
        ...user,
        taskStats: {
          total: stats?.totalTasks || 0,
          completed: stats?.completedTasks || 0,
          active: stats?.activeTasks || 0,
        },
      };
    });

    return res.status(200).json({
      success: true,
      message: "Employees fetched successfully",
      data: { count: enrichedUsers.length, users: enrichedUsers },
    });
    } catch (error) {
    console.error("Error fetching users:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users. Please try again later.",
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    if (req.user.role !== "admin" && req.user.id !== id) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const user = await User.findById(id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: { user },
    });
    } catch (error) {
    console.error("Error fetching user:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user. Please try again later.",
    });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    const updates = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) {
      updates.name = req.body.name.trim();
    }
    if (typeof req.body.email === "string" && req.body.email.trim()) {
      updates.email = req.body.email.trim().toLowerCase();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    const user = await User.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: { user },
    });
    } catch (error) {
    console.error("Error updating user:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user. Please try again later.",
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidId(id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    if (req.user.id === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account",
      });
    }

    const targetUser = await User.findById(id).select("role");
    if (!targetUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (targetUser.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin accounts cannot be deleted through this endpoint",
      });
    }

    await Task.updateMany({ assignedTo: id }, { $set: { assignedTo: null } });
    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Employee removed and assigned tasks unassigned",
    });
    } catch (error) {
    console.error("Error deleting user:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete user. Please try again later.",
    });
  }
};
