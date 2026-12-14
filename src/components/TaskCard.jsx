
import React, { useState } from "react";

function TaskCard({
  task,
  onStatusChange,
  onSubtaskStatusChange
}) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="task-card">

      <div className="task-header">
        <h3>{task.title}</h3>

        <span className={`priority ${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
      </div>

      <div className="task-details">
        <p>Deadline: {task.deadline}</p>
      </div>

      <div className="task-status-update">
        <label htmlFor={`status-${task.id}`}>
          Task Status:
        </label>

        <select
          id={`status-${task.id}`}
          value={task.status}
          onChange={(e) =>
            onStatusChange(task.id, e.target.value)
          }
        >
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="task-progress-info">
        <span>Progress</span>
        <strong>{task.progress}%</strong>
      </div>

      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${task.progress}%` }}
        ></div>
      </div>

      <button
        className="task-details-button"
        onClick={() => setShowDetails(!showDetails)}
      >
        {showDetails ? "Hide Subtasks" : "View Subtasks"}
      </button>

      {showDetails && (
        <div className="subtask-list">
          <h4>Subtasks</h4>

          {task.subtasks?.length > 0 ? (
            task.subtasks.map((subtask, index) => (
              <div className="subtask-item" key={index}>

                <span>{subtask.title}</span>

                <select
                  value={subtask.status}
                  onChange={(e) =>
                    onSubtaskStatusChange(
                      task.id,
                      index,
                      e.target.value
                    )
                  }
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>

              </div>
            ))
          ) : (
            <p>Subtasks will be added soon.</p>
          )}
        </div>
      )}

    </div>
  );
}

export default TaskCard;
