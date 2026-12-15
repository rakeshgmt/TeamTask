import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import DeadlineReminders from "../components/DeadlineReminders";
import TaskAttachments from "../components/TaskAttachments";
import TaskDetailModal from "../components/TaskDetailModal";
import ToastContainer from "../components/ToastContainer";
import { useToast } from "../hooks/useToast";
import { updateTaskStatus } from "../services/taskService";
import { getEmployeeDashboard } from "../services/userService";
import "../styles/dashboard.css";

const formatDeadline = (value) => {
  if (!value) return "No deadline";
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

const isTaskOverdue = (task) => {
  if (!task?.dueDate || task.status === "completed") return false;
  const dueMs = new Date(task.dueDate).getTime();
  return !Number.isNaN(dueMs) && dueMs < Date.now();
};

const isValidHttpUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

function EmployeeDashboard() {
  const navigate = useNavigate();
  const { toasts, showToast, dismissToast } = useToast(4000);
  const reminderToastShownRef = useRef(false);

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");
  const [selectedTaskId, setSelectedTaskId] = useState("");

  const [stats, setStats] = useState({
    totalTasks: 0,
    todoTasks: 0,
    inProgressTasks: 0,
    completedTasks: 0,
    overdueTasks: 0,
    dueSoonTasks: 0,
    avgProgress: 0,
    completionRate: 0,
  });
  const [reminders, setReminders] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [draftProgress, setDraftProgress] = useState({});

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadDashboard = useCallback(async () => {
    try {
      const response = await getEmployeeDashboard();
      const loadedTasks = response.data?.tasks || [];
      const loadedReminders = response.data?.reminders || [];

      setStats(response.data?.stats || {});
      setReminders(loadedReminders);
      setTasks(loadedTasks);

      const initialDrafts = {};
      for (const item of loadedTasks) {
        initialDrafts[item._id] =
          typeof item.progress === "number"
            ? item.progress
            : item.status === "completed"
              ? 100
              : item.status === "in-progress"
                ? 50
                : 0;
      }
      setDraftProgress(initialDrafts);

      if (loadedReminders.length > 0 && !reminderToastShownRef.current) {
        reminderToastShownRef.current = true;
        showToast(
          `You have ${loadedReminders.length} urgent/upcoming deadline alert(s).`,
          "warning",
          5000
        );
      }
    } catch (err) {
      if (!sessionStorage.getItem("authToken")) {
        navigate("/login", { replace: true });
        return;
      }
      showToast(err.message || "Unable to load your dashboard.", "error");
    } finally {
      setLoading(false);
    }
  }, [navigate, showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (!query) return true;
      return (
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query)
      );
    });
  }, [tasks, search, statusFilter]);

  const selectedTask = useMemo(
    () => tasks.find((item) => item._id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  const handleStatusChange = async (taskId, status) => {
    try {
      setUpdatingId(taskId);
      await updateTaskStatus(taskId, { status });
      showToast("Task status updated.", "success");
      await loadDashboard();
    } catch (err) {
      showToast(err.message || "Unable to update task status.", "error");
    } finally {
      setUpdatingId("");
    }
  };

  const handleProgressCommit = async (taskId, value) => {
    try {
      setUpdatingId(taskId);
      await updateTaskStatus(taskId, { progress: Number(value) });
      showToast(`Progress updated to ${value}%.`, "success");
      await loadDashboard();
    } catch (err) {
      showToast(err.message || "Unable to update task progress.", "error");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <DashboardLayout
      title="My Task Workspace"
      subtitle="Track assigned tasks, update completion progress, download task attachments, and meet deadlines."
      reminderCount={reminders.length}
    >
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <section className="tt-stats-grid">
        <div className="tt-stat-card tt-accent-indigo">
          <div className="tt-stat-label">Assigned Tasks</div>
          <div className="tt-stat-value">{stats.totalTasks || 0}</div>
        </div>
        <div className="tt-stat-card tt-accent-violet">
          <div className="tt-stat-label">Avg Progress</div>
          <div className="tt-stat-value">{stats.avgProgress || 0}%</div>
        </div>
        <div className="tt-stat-card tt-accent-cyan">
          <div className="tt-stat-label">In Progress</div>
          <div className="tt-stat-value">{stats.inProgressTasks || 0}</div>
        </div>
        <div className="tt-stat-card tt-accent-emerald">
          <div className="tt-stat-label">Completed</div>
          <div className="tt-stat-value">{stats.completedTasks || 0}</div>
        </div>
        <div className="tt-stat-card tt-accent-rose">
          <div className="tt-stat-label">Due / Overdue</div>
          <div className="tt-stat-value">
            {(stats.overdueTasks || 0) + (stats.dueSoonTasks || 0)}
          </div>
        </div>
      </section>

      <DeadlineReminders reminders={reminders} />

      <div className="tt-card">
        <div className="tt-tasks-header">
          <h2 className="tt-card-title">My Tasks</h2>
          <span className="tt-readonly-note">Click any card for full details</span>
        </div>

        <div className="tt-filter-bar tt-filter-bar-2">
          <input
            type="text"
            placeholder="Search your tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {loading ? (
          <div className="tt-empty">Loading your tasks...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="tt-empty">No tasks match the current filter.</div>
        ) : (
          <div className="tt-task-cards">
            {filteredTasks.map((task) => {
              const progressVal = draftProgress[task._id] ?? task.progress ?? 0;
              const overdue = isTaskOverdue(task);
              const validLink = isValidHttpUrl(task.projectUrl) ? task.projectUrl.trim() : "";

              return (
                <article
                  key={task._id}
                  className={`tt-task-card tt-task-card-clickable ${
                    overdue ? "tt-task-card-overdue" : ""
                  }`}
                  onClick={() => setSelectedTaskId(task._id)}
                >
                  {overdue && (
                    <span
                      className="tt-overdue-dot"
                      title="Deadline passed"
                      aria-label="Deadline passed"
                    />
                  )}

                  <div>
                    <div className="tt-task-card-top">
                      <h4 className="tt-card-ellipsis-title" title={task.title}>
                        {task.title}
                      </h4>
                      <span className={`tt-badge tt-priority-${task.priority}`}>
                        {task.priority}
                      </span>
                    </div>

                    <p className="tt-card-ellipsis-desc" title={task.description || ""}>
                      {task.description || "No description provided."}
                    </p>
                  </div>

                  <div className="tt-card-links-row">
                    {validLink ? (
                      <a
                        href={validLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tt-project-link-pill"
                        onClick={(e) => e.stopPropagation()}
                      >
                        🔗 Project Link
                      </a>
                    ) : (
                      <span className="tt-project-link-muted">🔗 No project link</span>
                    )}
                    <span className="tt-project-link-muted">
                      📎 {task.attachments?.length || 0} file(s)
                    </span>
                  </div>

                  <div
                    className="tt-progress-wrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="tt-progress-head">
                      <span>📊 Task Progress</span>
                      <span>{progressVal}%</span>
                    </div>
                    <div className="tt-progress-track">
                      <div
                        className="tt-progress-fill"
                        style={{ width: `${progressVal}%` }}
                      />
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      className="tt-slider"
                      aria-label={`Progress for ${task.title}`}
                      value={progressVal}
                      disabled={updatingId === task._id}
                      onChange={(e) =>
                        setDraftProgress((prev) => ({
                          ...prev,
                          [task._id]: Number(e.target.value),
                        }))
                      }
                      onMouseUp={(e) => handleProgressCommit(task._id, e.currentTarget.value)}
                      onTouchEnd={(e) => handleProgressCommit(task._id, e.currentTarget.value)}
                      onKeyUp={(e) => {
                        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                          handleProgressCommit(task._id, e.currentTarget.value);
                        }
                      }}
                    />
                  </div>

                  <div className="tt-task-card-meta">
                    <span className={`tt-badge tt-status-${task.status}`}>
                      {task.status}
                    </span>
                    <span className={overdue ? "tt-text-rose" : ""}>
                      📅 {formatDeadline(task.dueDate)}
                    </span>
                  </div>

                  <TaskAttachments
                    taskId={task._id}
                    attachments={task.attachments || []}
                    canUpload={false}
                    isAdmin={false}
                    onError={(msg) => showToast(msg, "error")}
                  />

                  <div
                    className="tt-task-card-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <label htmlFor={`status-${task._id}`} className="tt-stat-label">
                      Update Status
                    </label>
                    <select
                      id={`status-${task._id}`}
                      className="tt-inline-select"
                      value={task.status}
                      disabled={updatingId === task._id}
                      onChange={(e) => handleStatusChange(task._id, e.target.value)}
                    >
                      <option value="todo">To Do</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <TaskDetailModal
        task={selectedTask}
        isAdmin={false}
        onClose={() => setSelectedTaskId("")}
        onError={(msg) => showToast(msg, "error")}
      />
    </DashboardLayout>
  );
}

export default EmployeeDashboard;
