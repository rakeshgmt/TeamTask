const Task = require("../models/Task");

const CHECK_INTERVAL_MS = 15 * 60 * 1000;
const REMINDER_LEAD_MS = 24 * 60 * 60 * 1000;

const processDueTaskReminders = async () => {
  const now = new Date();
  const windowEnd = new Date(now.getTime() + REMINDER_LEAD_MS);

  const dueTasks = await Task.find({
    status: { $ne: "completed" },
    dueDate: { $ne: null, $lte: windowEnd },
    reminderSentAt: null,
  })
    .select("_id title dueDate assignedTo")
    .lean();

  if (dueTasks.length === 0) {
    return 0;
  }

  const ids = dueTasks.map((task) => task._id);
  await Task.updateMany(
    { _id: { $in: ids } },
    { $set: { reminderSentAt: now } }
  );

  console.log(`[Deadline Reminder] Flagged ${dueTasks.length} task(s) due within 24h or overdue.`);
  return dueTasks.length;
};

const startReminderScheduler = () => {
  processDueTaskReminders().catch((err) => {
    console.error("[Deadline Reminder] Initial check failed:", err.message);
  });

  const timer = setInterval(() => {
    processDueTaskReminders().catch((err) => {
      console.error("[Deadline Reminder] Scheduled check failed:", err.message);
    });
  }, CHECK_INTERVAL_MS);

  if (typeof timer.unref === "function") {
    timer.unref();
  }

  return timer;
};

module.exports = {
  processDueTaskReminders,
  startReminderScheduler,
};
