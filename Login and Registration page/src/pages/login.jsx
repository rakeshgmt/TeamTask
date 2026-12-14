
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    alert("Login form validation successful!");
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

          <form onSubmit={handleLogin}>

            <div className="form-group">
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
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
                  required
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

            <button type="submit" className="login-button">
              Sign In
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
