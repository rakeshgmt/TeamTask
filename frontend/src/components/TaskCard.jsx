function TaskCard({ task, index, deleteTask, editTask }) {
  return (
    <div>
      <h3>{task.title}</h3>

      <p>{task.description}</p>

      <p>Priority: {task.priority}</p>

      <p>Due Date: {task.dueDate}</p>

      <button onClick={() => editTask(index)}>
        Edit
      </button>

      <button onClick={() => deleteTask(index)}>
        Delete
      </button>
    </div>
  );
}

export default TaskCard;