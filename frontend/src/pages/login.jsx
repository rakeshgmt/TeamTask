

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import "./login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    // 1. Check whether email is empty
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    // 2. Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // 3. Reject passwords containing any whitespace
    if (/\s/.test(password)) {
      setError("Password must not contain spaces.");
      return;
    }

    // 4. Check whether password is empty
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    // 5. Validate password length
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // 6. Submit only after all validations pass
    try {
      setLoading(true);

      const response = await loginUser({
        email: email.trim(),
        password: password,
      });

      if (!response.success || !response.data?.token) {
        setError(response.message || "Login failed.");
        return;
      }

      const token = response.data.token;
      const user = response.data.user;

      // 7. Validate user role
      if (!user || !["admin", "employee"].includes(user.role)) {
        setError("Invalid user role received from server.");
        return;
      }

      // 8. Store authentication details
      sessionStorage.setItem("authToken", token);
      sessionStorage.setItem("user", JSON.stringify(user));
      sessionStorage.setItem("userRole", user.role);

      // 9. Redirect based on user role
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else if (user.role === "employee") {
        navigate("/employee/dashboard");
      }

      setSuccess(`Welcome back, ${user.name}!`);

      console.log("Logged-in user:", user);
      console.log("User role:", user.role);

    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        {/* Left Side */}
        <div className="login-left">

          <div className="brand">
            <div className="brand-icon">T</div>
            <span>TaskFlow</span>
          </div>

          <div className="welcome-content">
            <h1>Manage your work. Achieve more.</h1>

            <p>
              Organize your tasks, collaborate with your team,
              and track your progress in one place.
            </p>

            <div className="feature-list">
              <p>✓ Easy task management</p>
              <p>✓ Team collaboration</p>
              <p>✓ Track your productivity</p>
            </div>
          </div>

          <p className="left-footer">
            Your workspace, simplified.
          </p>

        </div>

        {/* Right Side */}
        <div className="login-right">

          <div className="login-heading">
            <h2>Welcome Back!</h2>
            <p>Enter your details to access your account.</p>
          </div>

          <form onSubmit={handleLogin} noValidate>

            <div className="form-group">
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Password</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <p className="error-message">{error}</p>
            )}

            {success && (
              <p className="success-message">{success}</p>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

          </form>

          <div className="signup-text">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </div>

        </div>

      </div>
    </div>
  );
}

export default Login;