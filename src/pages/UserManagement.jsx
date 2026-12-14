import { useState } from "react";

function UserManagement() {
  const [search, setSearch] = useState("");

  const [users, setUsers] = useState([
    {
      id: 1,
      name: "Mercy",
      email: "mercy@gmail.com",
      role: "Developer",
    },
    {
      id: 2,
      name: "John",
      email: "john@gmail.com",
      role: "Manager",
    },
  ]);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("");

  const addUser = () => {
    if (!newName || !newEmail || !newRole) {
      alert("Please fill all fields");
      return;
    }

    const newUser = {
      id: users.length + 1,
      name: newName,
      email: newEmail,
      role: newRole,
    };

    setUsers([...users, newUser]);

    setNewName("");
    setNewEmail("");
    setNewRole("");
  };

  const editUser = (id) => {
    const user = users.find((u) => u.id === id);

    const name = prompt("Enter New Name:", user.name);
    const email = prompt("Enter New Email:", user.email);
    const role = prompt("Enter New Role:", user.role);

    const updatedUsers = users.map((u) =>
      u.id === id
        ? {
            ...u,
            name: name || u.name,
            email: email || u.email,
            role: role || u.role,
          }
        : u
    );

    setUsers(updatedUsers);
  };

  const deleteUser = (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      setUsers(users.filter((user) => user.id !== id));
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "20px" }}>
      <h1>User Management</h1>

      <h3>Add Employee</h3>

      <input
        type="text"
        placeholder="Name"
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
      />

      {" "}

      <input
        type="email"
        placeholder="Email"
        value={newEmail}
        onChange={(e) => setNewEmail(e.target.value)}
      />

      {" "}

      <input
        type="text"
        placeholder="Role"
        value={newRole}
        onChange={(e) => setNewRole(e.target.value)}
      />

      {" "}

      <button onClick={addUser}>Add Employee</button>

      <br />
      <br />

      <input
        type="text"
        placeholder="Search Employee"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <br />
      <br />

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.name}</td>
              <td>{user.email}</td>

              <td
                style={{
                  color:
                    user.role === "Manager"
                      ? "red"
                      : user.role === "Developer"
                      ? "green"
                      : "blue",
                  fontWeight: "bold",
                }}
              >
                {user.role}
              </td>

              <td>
                <button onClick={() => editUser(user.id)}>
                  Edit
                </button>

                {" "}

                <button
                  onClick={() => deleteUser(user.id)}
                  style={{
                    backgroundColor: "red",
                    color: "white",
                  }}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UserManagement;