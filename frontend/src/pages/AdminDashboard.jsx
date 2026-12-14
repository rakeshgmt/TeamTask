import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminInsights from "../components/AdminInsights";
import ConfirmModal from "../components/ConfirmModal";
import DashboardLayout from "../components/DashboardLayout";
import DeadlineReminders from "../components/DeadlineReminders";
import TaskAttachments from "../components/TaskAttachments";
import TaskDetailModal from "../components/TaskDetailModal";
import ToastContainer from "../components/ToastContainer";
import { useToast } from "../hooks/useToast";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
  uploadTaskAttachment,
} from "../services/taskService";
import {
  deleteEmployee,
  getAdminDashboard,
  getEmployees,
} from "../services/userService";
import "../styles/dashboard.css";

const formatDate = (value) => {
  if (!value) return "No due date";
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

const getLocalDateTimeMin = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

const toLocalDateTimeInput = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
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

function AdminDashboard() {
  const navigate = useNavigate();
  const { toasts, showToast, dismissToast } = useToast(4000);
  const reminderToastShownRef = useRef(false);

  const [activeTab, setActiveTab] = useState("overview");
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: "",
    id: "",
    label: "",
  });
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [stats, setStats] = useState({
    totalTasks: 0,
    todoTasks: 0,
    inProgressTasks: 0,
    completedTasks: 0,
    overdueTasks: 0,
    dueSoonTasks: 0,
    employeeCount: 0,
    completionRate: 0,
    avgProgress: 0,
  });
  const [insights, setInsights] = useState({});
  const [reminders, setReminders] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // Create task form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectUrl, setProjectUrl] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [initialFile, setInitialFile] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const fileInputRef = useRef(null);

  const loadAdminData = useCallback(async () => {
    try {
      const [dashboardRes, tasksRes, employeesRes] = await Promise.all([
        getAdminDashboard(),
        getTasks(),
        getEmployees(),
      ]);

      const loadedReminders = dashboardRes.data?.reminders || [];
      setStats(dashboardRes.data?.stats || {});
      setInsights(dashboardRes.data?.insights || {});
      setReminders(loadedReminders);
      setTasks(tasksRes.data?.tasks || []);
      setEmployees(employeesRes.data?.users || []);

      if (loadedReminders.length > 0 && !reminderToastShownRef.current) {
        reminderToastShownRef.current = true;
        showToast(
          `${loadedReminders.length} task deadline alert(s) require attention.`,
          "warning",
          5000
        );
      }
    } catch (err) {
      if (!sessionStorage.getItem("authToken")) {
        navigate("/login", { replace: true });
        return;
      }
      showToast(err.message || "Unable to load admin dashboard.", "error");
    } finally {
      setLoading(false);
    }
  }, [navigate, showToast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  useEffect(() => {
    if (!showTaskModal) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowTaskModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showTaskModal]);

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (priorityFilter !== "all" && task.priority !== priorityFilter) return false;
      if (!query) return true;
      return (
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.assignedTo?.name?.toLowerCase().includes(query)
      );
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  const selectedTask = useMemo(
    () => tasks.find((item) => item._id === selectedTaskId) || null,
    [tasks, selectedTaskId]
  );

  const validateTaskForm = () => {
    const errors = {};
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const trimmedUrl = projectUrl.trim();

    if (!trimmedTitle) {
      errors.title = "Task title is required.";
    } else if (trimmedTitle.length < 3) {
      errors.title = "Task title must be at least 3 characters.";
    }

    if (!editingTask && !assignedTo) {
      errors.assignedTo = "Please select an employee to assign this task.";
    }

    if (!dueDate) {
      errors.dueDate = "Please choose a deadline date and time.";
    } else {
      const selectedTime = new Date(dueDate).getTime();
      const origDueInput = editingTask ? toLocalDateTimeInput(editingTask.dueDate) : "";
      const dueChanged = !editingTask || dueDate !== origDueInput;
      if (Number.isNaN(selectedTime) || (dueChanged && selectedTime <= Date.now())) {
        errors.dueDate = "Deadline must be a future date and time.";
      }
    }

    if (!trimmedDesc) {
      errors.description = "Task description is required.";
    } else if (trimmedDesc.length < 5) {
      errors.description = "Description must be at least 5 characters.";
    }

    if (!trimmedUrl) {
      errors.projectUrl = "Project URL is required.";
    } else if (!isValidHttpUrl(trimmedUrl)) {
      errors.projectUrl = "Enter a valid URL starting with http:// or https://.";
    }

    if (initialFile && initialFile.size > 2 * 1024 * 1024) {
      errors.file = "Attachment must be 2 MB or smaller.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetTaskForm = () => {
    setEditingTask(null);
    setTitle("");
    setDescription("");
    setProjectUrl("");
    setAssignedTo("");
    setPriority("medium");
    setDueDate("");
    setInitialFile(null);
    setFormErrors({});
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleOpenTaskModal = () => {
    resetTaskForm();
    setShowTaskModal(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTask(task);
    setTitle(task.title || "");
    setDescription(task.description || "");
    setProjectUrl(task.projectUrl || "");
    setAssignedTo(task.assignedTo?._id || "");
    setPriority(task.priority || "medium");
    setDueDate(toLocalDateTimeInput(task.dueDate));
    setInitialFile(null);
    setFormErrors({});
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowTaskModal(true);
  };

  const handleSaveTask = async (event) => {
    event.preventDefault();

    if (!validateTaskForm()) {
      showToast("Please fix the highlighted fields in the task form.", "error");
      return;
    }

    try {
      setSubmitting(true);
      let targetTaskId = editingTask?._id || "";

      if (editingTask) {
        await updateTask(editingTask._id, {
          title: title.trim(),
          description: description.trim(),
          projectUrl: projectUrl.trim(),
          priority,
          dueDate: new Date(dueDate).toISOString(),
        });
      } else {
        const createdRes = await createTask({
          title: title.trim(),
          description: description.trim(),
          projectUrl: projectUrl.trim(),
          assignedTo,
          priority,
          dueDate: new Date(dueDate).toISOString(),
        });
        targetTaskId = createdRes.data?.task?._id || "";
      }

      if (initialFile && targetTaskId) {
        await uploadTaskAttachment(targetTaskId, initialFile);
      }

      const wasEditing = Boolean(editingTask);
      resetTaskForm();
      setShowTaskModal(false);
      showToast(
        wasEditing ? "Task updated successfully." : "Task created and assigned successfully.",
        "success"
      );
      await loadAdminData();
    } catch (err) {
      showToast(err.message || "Failed to save task.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTask = (taskId, taskTitle) => {
    setConfirmState({
      open: true,
      type: "task",
      id: taskId,
      label: taskTitle,
    });
  };

  const handleDeleteEmployee = (employeeId, employeeName) => {
    setConfirmState({
      open: true,
      type: "employee",
      id: employeeId,
      label: employeeName,
    });
  };

  const handleConfirmAction = async () => {
    if (!confirmState.id) return;
    try {
      setConfirmLoading(true);
      if (confirmState.type === "task") {
        await deleteTask(confirmState.id);
        if (selectedTaskId === confirmState.id) setSelectedTaskId("");
        showToast("Task deleted permanently.", "info");
      } else if (confirmState.type === "employee") {
        await deleteEmployee(confirmState.id);
        showToast(`Removed employee ${confirmState.label}.`, "info");
      }
      setConfirmState({ open: false, type: "", id: "", label: "" });
      await loadAdminData();
    } catch (err) {
      showToast(err.message || "Action failed.", "error");
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Team Admin Control Center"
      subtitle="Assign future-dated tasks, review progress insights, and manage your team."
      reminderCount={reminders.length}
    >
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <div className="tt-tabs">
        <button
          type="button"
          className={`tt-tab ${activeTab === "overview" ? "tt-tab-active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          Overview & Insights
        </button>
        <button
          type="button"
          className={`tt-tab ${activeTab === "tasks" ? "tt-tab-active" : ""}`}
          onClick={() => setActiveTab("tasks")}
        >
          Tasks ({tasks.length})
        </button>
        <button
          type="button"
          className={`tt-tab ${activeTab === "employees" ? "tt-tab-active" : ""}`}
          onClick={() => setActiveTab("employees")}
        >
          Employee List ({employees.length})
        </button>
      </div>

      {loading ? (
        <div className="tt-card tt-empty">Loading workspace data...</div>
      ) : activeTab === "overview" ? (
        <>
          <section className="tt-stats-grid">
            <div className="tt-stat-card tt-accent-indigo">
              <div className="tt-stat-label">Total Tasks</div>
              <div className="tt-stat-value">{stats.totalTasks || 0}</div>
            </div>
            <div className="tt-stat-card tt-accent-cyan">
              <div className="tt-stat-label">Avg Progress</div>
              <div className="tt-stat-value">{stats.avgProgress || 0}%</div>
            </div>
            <div className="tt-stat-card tt-accent-emerald">
              <div className="tt-stat-label">Completion Rate</div>
              <div className="tt-stat-value">{stats.completionRate || 0}%</div>
            </div>
            <div className="tt-stat-card tt-accent-rose">
              <div className="tt-stat-label">Overdue / Due Soon</div>
              <div className="tt-stat-value">
                {(stats.overdueTasks || 0) + (stats.dueSoonTasks || 0)}
              </div>
            </div>
            <div className="tt-stat-card tt-accent-violet">
              <div className="tt-stat-label">Employees</div>
              <div className="tt-stat-value">{stats.employeeCount || 0}</div>
            </div>
          </section>

          <AdminInsights stats={stats} insights={insights} />

          <DeadlineReminders reminders={reminders} showAssignee />
        </>
      ) : activeTab === "tasks" ? (
        <div className="tt-card">
          <div className="tt-tasks-header">
            <div className="tt-tasks-header-left">
              <button
                type="button"
                className="tt-btn-add-task"
                onClick={handleOpenTaskModal}
              >
                + Add Task
              </button>
              <h2 className="tt-card-title">Assigned Task Cards</h2>
            </div>
            <span className="tt-readonly-note">Click any card for full details</span>
          </div>

          <div className="tt-filter-bar">
            <input
              type="text"
              placeholder="Search title, description, or employee..."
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
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="all">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {filteredTasks.length === 0 ? (
            <div className="tt-empty">No matching tasks found.</div>
          ) : (
            <div className="tt-task-cards">
              {filteredTasks.map((task) => {
                const progressVal =
                  typeof task.progress === "number"
                    ? task.progress
                    : task.status === "completed"
                      ? 100
                      : task.status === "in-progress"
                        ? 50
                        : 0;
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

                    <div className="tt-task-card-meta">
                      <span className="tt-assignee-pill">
                        👤 {task.assignedTo?.name || "Unassigned"}
                      </span>
                      <span className={`tt-badge tt-status-${task.status}`}>
                        {task.status}
                      </span>
                      <span className={overdue ? "tt-text-rose" : ""}>
                        📅 {formatDate(task.dueDate)}
                      </span>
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

                    <div className="tt-progress-wrap">
                      <div className="tt-progress-head">
                        <span>📊 Progress</span>
                        <span>{progressVal}%</span>
                      </div>
                      <div className="tt-progress-track">
                        <div
                          className="tt-progress-fill"
                          style={{ width: `${progressVal}%` }}
                        />
                      </div>
                    </div>

                    <TaskAttachments
                      taskId={task._id}
                      attachments={task.attachments || []}
                      canUpload
                      isAdmin
                      onUpdated={() => {
                        showToast("Attachment updated.", "success");
                        return loadAdminData();
                      }}
                      onError={(msg) => showToast(msg, "error")}
                    />

                    <div
                      className="tt-task-card-actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span className="tt-readonly-note">
                        🔒 Status locked
                      </span>
                      <div className="tt-card-action-btns">
                        <button
                          type="button"
                          className="tt-btn-edit-sm"
                          onClick={() => handleOpenEditModal(task)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="tt-btn-danger-sm"
                          onClick={() => handleDeleteTask(task._id, task.title)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="tt-card">
          <h2 className="tt-card-title">Registered Employees</h2>
          {employees.length === 0 ? (
            <div className="tt-empty">
              No employees registered yet. Employees can sign up via the Register page.
            </div>
          ) : (
            <div className="tt-table-wrap">
              <table className="tt-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Total Tasks</th>
                    <th>Active</th>
                    <th>Completed</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr key={emp._id}>
                      <td>
                        <div className="tt-task-title">{emp.name}</div>
                      </td>
                      <td>{emp.email}</td>
                      <td>{emp.taskStats?.total ?? 0}</td>
                      <td>{emp.taskStats?.active ?? 0}</td>
                      <td>{emp.taskStats?.completed ?? 0}</td>
                      <td>
                        <button
                          type="button"
                          className="tt-btn-danger-sm"
                          onClick={() => handleDeleteEmployee(emp._id, emp.name)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showTaskModal && (
        <div
          className="tt-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-task-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowTaskModal(false);
          }}
        >
          <div className="tt-modal">
            <div className="tt-modal-head">
              <h2 id="add-task-modal-title">
                {editingTask ? "Edit Task" : "Assign New Task"}
              </h2>
              <button
                type="button"
                className="tt-modal-close"
                onClick={() => setShowTaskModal(false)}
                aria-label="Close task form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveTask} noValidate>
              <div className="tt-field">
                <label htmlFor="task-title">Task Title *</label>
                <input
                  id="task-title"
                  type="text"
                  className={formErrors.title ? "tt-input-invalid" : ""}
                  placeholder="e.g. Finalize Q4 release notes"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (formErrors.title) {
                      setFormErrors((prev) => ({ ...prev, title: "" }));
                    }
                  }}
                />
                {formErrors.title && (
                  <div className="tt-field-error">{formErrors.title}</div>
                )}
              </div>

              <div className="tt-field">
                <label htmlFor="task-assignee">
                  {editingTask ? "Assigned To (Locked)" : "Assign To Employee *"}
                </label>
                {editingTask ? (
                  <div className="tt-locked-assignee">
                    👤 {editingTask.assignedTo?.name || "Unassigned"}
                    {editingTask.assignedTo?.email ? ` (${editingTask.assignedTo.email})` : ""}
                  </div>
                ) : (
                  <>
                    <select
                      id="task-assignee"
                      className={formErrors.assignedTo ? "tt-input-invalid" : ""}
                      value={assignedTo}
                      onChange={(e) => {
                        setAssignedTo(e.target.value);
                        if (formErrors.assignedTo) {
                          setFormErrors((prev) => ({ ...prev, assignedTo: "" }));
                        }
                      }}
                    >
                      <option value="">-- Select Employee --</option>
                      {employees.map((emp) => (
                        <option key={emp._id} value={emp._id}>
                          {emp.name} ({emp.email})
                        </option>
                      ))}
                    </select>
                    {formErrors.assignedTo && (
                      <div className="tt-field-error">{formErrors.assignedTo}</div>
                    )}
                  </>
                )}
              </div>

              <div className="tt-field-row">
                <div className="tt-field">
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="tt-field">
                  <label htmlFor="task-due">Deadline (Future Only) *</label>
                  <input
                    id="task-due"
                    type="datetime-local"
                    className={formErrors.dueDate ? "tt-input-invalid" : ""}
                    min={getLocalDateTimeMin()}
                    value={dueDate}
                    onChange={(e) => {
                      setDueDate(e.target.value);
                      if (formErrors.dueDate) {
                        setFormErrors((prev) => ({ ...prev, dueDate: "" }));
                      }
                    }}
                  />
                  {formErrors.dueDate && (
                    <div className="tt-field-error">{formErrors.dueDate}</div>
                  )}
                </div>
              </div>

              <div className="tt-field">
                <label htmlFor="task-url">Project URL *</label>
                <input
                  id="task-url"
                  type="url"
                  className={formErrors.projectUrl ? "tt-input-invalid" : ""}
                  placeholder="https://github.com/teamtask/project-docs"
                  value={projectUrl}
                  onChange={(e) => {
                    setProjectUrl(e.target.value);
                    if (formErrors.projectUrl) {
                      setFormErrors((prev) => ({ ...prev, projectUrl: "" }));
                    }
                  }}
                />
                {formErrors.projectUrl && (
                  <div className="tt-field-error">{formErrors.projectUrl}</div>
                )}
              </div>

              <div className="tt-field">
                <label htmlFor="task-desc">Description *</label>
                <textarea
                  id="task-desc"
                  rows={3}
                  className={formErrors.description ? "tt-input-invalid" : ""}
                  placeholder="Detailed task instructions..."
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (formErrors.description) {
                      setFormErrors((prev) => ({ ...prev, description: "" }));
                    }
                  }}
                />
                {formErrors.description && (
                  <div className="tt-field-error">{formErrors.description}</div>
                )}
              </div>

              <div className="tt-field">
                <label htmlFor="task-attachment">Attachment (Optional, max 2 MB)</label>
                <input
                  ref={fileInputRef}
                  id="task-attachment"
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.doc,.docx,.xls,.xlsx"
                  onChange={(e) => {
                    setInitialFile(e.target.files?.[0] || null);
                    if (formErrors.file) {
                      setFormErrors((prev) => ({ ...prev, file: "" }));
                    }
                  }}
                />
                {formErrors.file && (
                  <div className="tt-field-error">{formErrors.file}</div>
                )}
              </div>

              <div className="tt-modal-actions">
                <button
                  type="button"
                  className="tt-btn-secondary"
                  onClick={() => setShowTaskModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="tt-btn-primary" disabled={submitting}>
                  {submitting
                    ? editingTask
                      ? "Saving..."
                      : "Assigning..."
                    : editingTask
                      ? "Save Changes"
                      : "Create & Assign Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <TaskDetailModal
        task={selectedTask}
        isAdmin
        onClose={() => setSelectedTaskId("")}
        onUpdated={() => {
          showToast("Attachment updated.", "success");
          return loadAdminData();
        }}
        onError={(msg) => showToast(msg, "error")}
      />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.type === "task" ? "Delete Task" : "Remove Employee"}
        message={
          confirmState.type === "task"
            ? `Task "${confirmState.label}" and any attached files will be deleted permanently. Do you want to continue?`
            : `Employee "${confirmState.label}" will be removed permanently and their assigned tasks will become unassigned.`
        }
        confirmLabel="Confirm Delete"
        loading={confirmLoading}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState({ open: false, type: "", id: "", label: "" })}
      />
    </DashboardLayout>
  );
}

export default AdminDashboard;
