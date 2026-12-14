const URGENCY_LABELS = {
  overdue: "Overdue",
  "due-today": "Due Today",
  "due-soon": "Due Soon",
};

const formatDueDate = (value) => {
  if (!value) return "No deadline";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function DeadlineReminders({ reminders = [], showAssignee = false }) {
  if (!reminders.length) {
    return (
      <section className="tt-reminder-panel tt-reminder-clear">
        <div className="tt-reminder-header">
          <div>
            <h3>Auto Deadline Reminders</h3>
            <p>All active tasks are on schedule. No urgent deadlines in the next 48 hours.</p>
          </div>
          <span className="tt-badge tt-badge-success">On Track</span>
        </div>
      </section>
    );
  }

  const overdueCount = reminders.filter((item) => item.urgency === "overdue").length;

  return (
    <section className="tt-reminder-panel tt-reminder-active">
      <div className="tt-reminder-header">
        <div>
          <h3>Auto Deadline Reminders</h3>
          <p>
            {overdueCount > 0
              ? `${overdueCount} overdue and ${reminders.length - overdueCount} upcoming deadline(s) need attention.`
              : `${reminders.length} task(s) due within the next 48 hours.`}
          </p>
        </div>
        <span className="tt-badge tt-badge-danger">{reminders.length} Alert(s)</span>
      </div>

      <div className="tt-reminder-list">
        {reminders.map((item) => (
          <div key={item.taskId} className={`tt-reminder-item tt-urgency-${item.urgency}`}>
            <div className="tt-reminder-main">
              <span className={`tt-urgency-pill tt-pill-${item.urgency}`}>
                {URGENCY_LABELS[item.urgency] || "Upcoming"}
              </span>
              <strong>{item.title}</strong>
              {showAssignee && (
                <span className="tt-reminder-assignee">
                  Assigned: {item.assignedTo?.name || "Unassigned"}
                </span>
              )}
            </div>
            <div className="tt-reminder-meta">
              <span>{item.message}</span>
              <time>{formatDueDate(item.dueDate)}</time>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default DeadlineReminders;
