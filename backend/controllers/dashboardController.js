const Task = require("../models/Task");
const User = require("../models/user");
const { buildDeadlineReminders } = require("../utils/deadlineReminders");

const summarizeTasks = (tasks, reminders) => {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const progressSum = tasks.reduce((sum, task) => {
    const fallback = task.status === "completed" ? 100 : task.status === "in-progress" ? 50 : 0;
    return sum + (typeof task.progress === "number" ? task.progress : fallback);
  }, 0);

  return {
    totalTasks,
    todoTasks: tasks.filter((t) => t.status === "todo").length,
    inProgressTasks: tasks.filter((t) => t.status === "in-progress").length,
    completedTasks,
    unassignedTasks: tasks.filter((t) => !t.assignedTo).length,
    overdueTasks: reminders.filter((r) => r.urgency === "overdue").length,
    dueSoonTasks: reminders.filter((r) => r.urgency !== "overdue").length,
    completionRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
    avgProgress: totalTasks ? Math.round(progressSum / totalTasks) : 0,
  };
};

exports.getAdminDashboard = async (req, res) => {
  try {
    const [tasks, employees] = await Promise.all([
      Task.find()
        .select("-attachments.data")
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 })
        .lean(),
      User.find({ role: "employee" }).select("name email").lean(),
    ]);

    const reminders = buildDeadlineReminders(tasks);
    const stats = {
      ...summarizeTasks(tasks, reminders),
      employeeCount: employees.length,
    };

    const priorityBreakdown = {
      high: tasks.filter((t) => t.priority === "high").length,
      medium: tasks.filter((t) => t.priority === "medium").length,
      low: tasks.filter((t) => t.priority === "low").length,
    };

    const workloadMap = new Map(
      employees.map((emp) => [
        emp._id.toString(),
        {
          _id: emp._id,
          name: emp.name,
          active: 0,
          completed: 0,
          total: 0,
        },
      ])
    );

    for (const task of tasks) {
      const empId = task.assignedTo?._id?.toString();
      if (!empId || !workloadMap.has(empId)) continue;
      const entry = workloadMap.get(empId);
      entry.total += 1;
      if (task.status === "completed") entry.completed += 1;
      else entry.active += 1;
    }

    const employeeWorkload = Array.from(workloadMap.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);

    return res.status(200).json({
      success: true,
      message: "Admin dashboard data fetched successfully",
      data: {
        stats,
        reminders,
        insights: {
          priorityBreakdown,
          employeeWorkload,
        },
        recentTasks: tasks.slice(0, 8),
      },
    });
    } catch (error) {
    console.error("Error loading admin dashboard:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load admin dashboard. Please try again later.",
    });
  }
};

exports.getEmployeeDashboard = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id })
      .select("-attachments.data")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ dueDate: 1, createdAt: -1 })
      .lean();

    const reminders = buildDeadlineReminders(tasks);
    const stats = summarizeTasks(tasks, reminders);

    return res.status(200).json({
      success: true,
      message: "Employee dashboard data fetched successfully",
      data: {
        stats,
        reminders,
        tasks,
      },
    });
    } catch (error) {
    console.error("Error loading employee dashboard:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load employee dashboard. Please try again later.",
    });
  }
};
