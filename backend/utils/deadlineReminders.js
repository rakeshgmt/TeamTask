const REMINDER_WINDOW_HOURS = 48;
const URGENT_WINDOW_HOURS = 24;

const classifyDeadline = (task, now = new Date()) => {
  if (!task.dueDate || task.status === "completed") {
    return null;
  }

  const due = new Date(task.dueDate);
  if (Number.isNaN(due.getTime())) {
    return null;
  }

  const diffMs = due.getTime() - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffMs < 0) {
    return {
      taskId: task._id,
      title: task.title,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
      assignedTo: task.assignedTo || null,
      urgency: "overdue",
      hoursRemaining: Math.round(diffHours),
      message: "Task deadline has passed",
    };
  }

  if (diffHours <= URGENT_WINDOW_HOURS) {
    return {
      taskId: task._id,
      title: task.title,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
      assignedTo: task.assignedTo || null,
      urgency: "due-today",
      hoursRemaining: Math.max(1, Math.round(diffHours)),
      message: "Due within 24 hours",
    };
  }

  if (diffHours <= REMINDER_WINDOW_HOURS) {
    return {
      taskId: task._id,
      title: task.title,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
      assignedTo: task.assignedTo || null,
      urgency: "due-soon",
      hoursRemaining: Math.round(diffHours),
      message: "Due within 48 hours",
    };
  }

  return null;
};

const buildDeadlineReminders = (tasks, now = new Date()) => {
  const urgencyRank = { overdue: 0, "due-today": 1, "due-soon": 2 };

  return tasks
    .map((task) => classifyDeadline(task, now))
    .filter(Boolean)
    .sort((a, b) => {
      if (urgencyRank[a.urgency] !== urgencyRank[b.urgency]) {
        return urgencyRank[a.urgency] - urgencyRank[b.urgency];
      }
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });
};

module.exports = {
  REMINDER_WINDOW_HOURS,
  URGENT_WINDOW_HOURS,
  classifyDeadline,
  buildDeadlineReminders,
};
