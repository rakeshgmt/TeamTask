
import React from "react";
import EmployeeProfile from "./EmployeeProfile";
import TaskCard from "./TaskCard";
import "./EmployeeDashboard.css";
import employees from "../data/employeeData";
import taskData from "../data/taskData";

function EmployeeDashboard({ employeeId = "EMP001" }) {
  const employee = employees.find(emp => emp.id === employeeId);

  // Load saved tasks from localStorage
  const [tasks, setTasks] = React.useState(() => {
    try {
      const savedTasks = localStorage.getItem(
        `teamtask_${employeeId}`
      );

      return savedTasks
        ? JSON.parse(savedTasks)
        : taskData[employeeId] || [];
    } catch (error) {
      return taskData[employeeId] || [];
    }
  });

  const [selectedStatus, setSelectedStatus] = React.useState("All");

  // Save tasks whenever they change
  React.useEffect(() => {
    localStorage.setItem(
      `teamtask_${employeeId}`,
      JSON.stringify(tasks)
    );
  }, [tasks, employeeId]);

  if (!employee) {
    return <h2>Employee not found</h2>;
  }

  // Update main task status
  const handleStatusChange = (taskId, newStatus) => {
    setTasks(previousTasks =>
      previousTasks.map(task => {
        if (task.id !== taskId) return task;

        const subtasks = (task.subtasks || []).map(subtask => ({
          ...subtask,
          status: newStatus
        }));

        const completedCount = subtasks.filter(
          subtask => subtask.status === "Completed"
        ).length;

        const progress = subtasks.length > 0
          ? Math.round((completedCount / subtasks.length) * 100)
          : newStatus === "Completed" ? 100 : 0;

        return {
          ...task,
          status: newStatus,
          progress,
          subtasks
        };
      })
    );
  };

  // Update individual subtask status
  const handleSubtaskStatusChange = (
    taskId,
    subtaskIndex,
    newStatus
  ) => {
    setTasks(previousTasks =>
      previousTasks.map(task => {
        if (task.id !== taskId) return task;

        const subtasks = (task.subtasks || []).map((subtask, index) =>
          index === subtaskIndex
            ? { ...subtask, status: newStatus }
            : subtask
        );

        const completedCount = subtasks.filter(
          subtask => subtask.status === "Completed"
        ).length;

        const progress = subtasks.length > 0
          ? Math.round((completedCount / subtasks.length) * 100)
          : 0;

        let taskStatus = "In Progress";

        if (
          subtasks.length > 0 &&
          subtasks.every(s => s.status === "Completed")
        ) {
          taskStatus = "Completed";
        } else if (
          subtasks.length > 0 &&
          subtasks.every(s => s.status === "Pending")
        ) {
          taskStatus = "Pending";
        }

        return {
          ...task,
          subtasks,
          progress,
          status: taskStatus
        };
      })
    );
  };

  const totalTasks = tasks.length;

  const completed = tasks.filter(
    task => task.status === "Completed"
  ).length;

  const inProgress = tasks.filter(
    task => task.status === "In Progress"
  ).length;

  const pending = tasks.filter(
    task => task.status === "Pending"
  ).length;

  const filteredTasks = selectedStatus === "All"
    ? tasks
    : tasks.filter(task => task.status === selectedStatus);

  return (
    <div className="dashboard">

      <header className="topbar">
        <div>
          <h2>TeamTask</h2>
          <p>Employee Portal</p>
        </div>

        <div className="employee-name">
          {employee.name}
        </div>
      </header>

      <main className="main-content">

        <section className="welcome-section">
          <h1>Welcome back, {employee.name}!</h1>
          <p>Employee Dashboard</p>
          <p>Project: Web Application Development</p>
          <p>My Responsibility: {employee.responsibility}</p>
        </section>

        <section className="stats-grid">

          <div
            className="stat-card"
            onClick={() => setSelectedStatus("All")}
          >
            <span>Total Tasks</span>
            <h2>{totalTasks}</h2>
          </div>

          <div
            className="stat-card"
            onClick={() => setSelectedStatus("Completed")}
          >
            <span>Completed</span>
            <h2>{completed}</h2>
          </div>

          <div
            className="stat-card"
            onClick={() => setSelectedStatus("In Progress")}
          >
            <span>In Progress</span>
            <h2>{inProgress}</h2>
          </div>

          <div
            className="stat-card"
            onClick={() => setSelectedStatus("Pending")}
          >
            <span>Pending</span>
            <h2>{pending}</h2>
          </div>

        </section>

        <section className="tasks-section">

          <h2>
            {selectedStatus === "All"
              ? "My Tasks"
              : selectedStatus + " Tasks"}
          </h2>

          <div className="task-list">

            {filteredTasks.length > 0 ? (
              filteredTasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onStatusChange={handleStatusChange}
                  onSubtaskStatusChange={handleSubtaskStatusChange}
                />
              ))
            ) : (
              <p>No tasks available in this category.</p>
            )}

          </div>

        </section>

        <section className="profile-section">
          <EmployeeProfile employee={employee} />
        </section>

      </main>
    </div>
  );
}

export default EmployeeDashboard;
