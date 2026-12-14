import { useState } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";

function TaskManagement() {

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingIndex, setEditingIndex] =
    useState(null);

  const addTask = (task) => {
    setTasks([...tasks, task]);
  };

  const deleteTask = (index) => {
    const updatedTasks =
      tasks.filter((_, i) => i !== index);

    setTasks(updatedTasks);
  };

  const editTask = (index) => {
    setEditingIndex(index);
  };

  const updateTask = (updatedTask) => {
    const updatedTasks = [...tasks];

    updatedTasks[editingIndex] =
      updatedTask;

    setTasks(updatedTasks);

    setEditingIndex(null);
  };

  const filteredTasks = tasks.filter(
    (task) =>
      task.title
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (filter === "All" ||
        task.priority === filter)
  );

  return (
    <div>
      <h1>
        TeamTask - Task Management Module
      </h1>

      <input
        type="text"
        placeholder="Search Task"
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
      />

      <br /><br />

      <select
        value={filter}
        onChange={(e) =>
          setFilter(e.target.value)
        }
      >
        <option>All</option>
        <option>High</option>
        <option>Medium</option>
        <option>Low</option>
      </select>

      <TaskForm
        addTask={addTask}
        editingTask={
          editingIndex !== null
            ? tasks[editingIndex]
            : null
        }
        updateTask={updateTask}
      />

      <TaskList
        tasks={filteredTasks}
        deleteTask={deleteTask}
        editTask={editTask}
      />
    </div>
  );
}

export default TaskManagement;