

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";

// Protect dashboard routes
function ProtectedRoute({ allowedRole, children }) {
  const token = sessionStorage.getItem("authToken");
  const userRole = sessionStorage.getItem("userRole");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (userRole !== allowedRole) {
    if (userRole === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    if (userRole === "employee") {
      return <Navigate to="/employee/dashboard" replace />;
    }

    return <Navigate to="/" replace />;
  }

  return children;
}

// Temporary Admin Dashboard
function AdminDashboard() {
  return <h1>Welcome to Admin Dashboard</h1>;
}

// Temporary Employee Dashboard
function EmployeeDashboard() {
  return <h1>Welcome to Employee Dashboard</h1>;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/employee/dashboard"
          element={
            <ProtectedRoute allowedRole="employee">
              <EmployeeDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
