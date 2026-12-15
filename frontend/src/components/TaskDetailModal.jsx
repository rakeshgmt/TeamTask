import { useEffect, useState } from "react";
import TaskAttachments from "./TaskAttachments";

const formatDateTime = (value) => {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getSafeHref = (url) => {
  if (typeof url !== "string" || !url.trim()) return "";
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
};

function TaskDetailModal({
  task,
  isAdmin = false,
  onClose,
  onUpdated,
  onError,
}) {
  const [renderedAt] = useState(() => Date.now());

  useEffect(() => {
    if (!task) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const progressVal =
    typeof task.progress === "number"
      ? task.progress
      : task.status === "completed"
        ? 100
        : task.status === "in-progress"
          ? 50
          : 0;

  const isOverdue =
    Boolean(task.dueDate) &&
    task.status !== "completed" &&
    new Date(task.dueDate).getTime() < renderedAt;

  const safeProjectHref = getSafeHref(task.projectUrl);

  return (
    <div
      className="tt-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="tt-modal tt-detail-modal">
        <div className="tt-modal-head">
          <div className="tt-detail-badges">
            <span className={`tt-badge tt-priority-${task.priority}`}>
              {task.priority}
            </span>
            <span className={`tt-badge tt-status-${task.status}`}>
              {task.status}
            </span>
            {isOverdue && (
              <span className="tt-badge tt-badge-danger">Overdue</span>
            )}
          </div>
          <button
            type="button"
            className="tt-modal-close"
            onClick={onClose}
            aria-label="Close task details"
          >
            ×
          </button>
        </div>

        <h2 id="task-detail-title" className="tt-detail-title">
          {task.title}
        </h2>

        <div className="tt-detail-section">
          <div className="tt-detail-label">📝 Description</div>
          <p className="tt-detail-desc">
            {task.description || "No description provided."}
          </p>
        </div>

        <div className="tt-detail-grid">
          <div className="tt-detail-box">
            <div className="tt-detail-label">👤 Assigned To</div>
            <div className="tt-detail-val">
              {task.assignedTo?.name || "Unassigned"}
              {task.assignedTo?.email && (
                <span className="tt-detail-sub">{task.assignedTo.email}</span>
              )}
            </div>
          </div>

          <div className="tt-detail-box">
            <div className="tt-detail-label">🧑‍💼 Created By</div>
            <div className="tt-detail-val">
              {task.createdBy?.name || "Team Admin"}
              {task.createdBy?.email && (
                <span className="tt-detail-sub">{task.createdBy.email}</span>
              )}
            </div>
          </div>

          <div className="tt-detail-box">
            <div className="tt-detail-label">📅 Deadline</div>
            <div className={`tt-detail-val ${isOverdue ? "tt-text-rose" : ""}`}>
              {formatDateTime(task.dueDate)}
            </div>
          </div>

          <div className="tt-detail-box">
            <div className="tt-detail-label">🕒 Created On</div>
            <div className="tt-detail-val">{formatDateTime(task.createdAt)}</div>
          </div>
        </div>

        <div className="tt-detail-section">
          <div className="tt-detail-label">🔗 Project URL</div>
          {safeProjectHref ? (
            <a
              href={safeProjectHref}
              target="_blank"
              rel="noopener noreferrer"
              className="tt-detail-url"
            >
              🔗 {safeProjectHref}
            </a>
          ) : (
            <span className="tt-attach-empty">No project link added</span>
          )}
        </div>

        <div className="tt-detail-section">
          <div className="tt-progress-head">
            <span>📊 Completion Progress</span>
            <span>{progressVal}%</span>
          </div>
          <div className="tt-progress-track">
            <div className="tt-progress-fill" style={{ width: `${progressVal}%` }} />
          </div>
        </div>

        <div className="tt-detail-section">
          <div className="tt-detail-label">📎 Attachments ({task.attachments?.length || 0})</div>
          <TaskAttachments
            taskId={task._id}
            attachments={task.attachments || []}
            canUpload={isAdmin}
            isAdmin={isAdmin}
            onUpdated={onUpdated}
            onError={onError}
          />
        </div>

        <div className="tt-modal-actions">
          <button type="button" className="tt-btn-primary" onClick={onClose}>
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}

export default TaskDetailModal;
