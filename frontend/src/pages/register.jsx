

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import "./register.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleRegister = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    // 1. Check whether name is empty
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    // 2. Validate name length
    if (name.trim().length < 3) {
      setError("Name must contain at least 3 characters.");
      return;
    }

    // 3. Check whether email is empty
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    // 4. Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // 5. Check whether password is empty
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    // 6. Reject whitespace anywhere in password
    if (/\s/.test(password)) {
      setError("Password must not contain spaces.");
      return;
    }

    // 7. Validate minimum password length
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // 8. Validate uppercase letter
    if (!/[A-Z]/.test(password)) {
      setError("Password must contain at least one uppercase letter.");
      return;
    }

    // 9. Validate lowercase letter
    if (!/[a-z]/.test(password)) {
      setError("Password must contain at least one lowercase letter.");
      return;
    }

    // 10. Validate number
    if (!/[0-9]/.test(password)) {
      setError("Password must contain at least one number.");
      return;
    }

    // 11. Check whether confirm password is empty
    if (!confirmPassword) {
      setError("Please confirm your password.");
      return;
    }

    // 12. Reject whitespace in confirm password
    if (/\s/.test(confirmPassword)) {
      setError("Confirm password must not contain spaces.");
      return;
    }

    // 13. Check whether both passwords match
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // 14. Submit only after all validations pass
    try {
      setLoading(true);

      const response = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password: password,
      });

      if (!response.success) {
        setError(response.message || "Registration failed.");
        return;
      }

      setSuccess(
        response.message || "Registration successful! Please sign in."
      );

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/");
      }, 2000);

    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">

        {/* Left Section */}
        <div className="register-left">

          <div className="register-brand">
            <div className="register-brand-icon">T</div>
            <span>TaskFlow</span>
          </div>

          <div className="register-welcome">
            <h1>Start your journey with us.</h1>

            <p>
              Create your account and bring your team's
              tasks, projects, and collaboration together.
            </p>

            <div className="register-features">
              <p>✓ Organize your daily tasks</p>
              <p>✓ Collaborate with your team</p>
              <p>✓ Track your project progress</p>
            </div>
          </div>

          <p className="register-footer">
            Work smarter. Achieve more.
          </p>

        </div>

        {/* Right Section */}
        <div className="register-right">

          <div className="register-heading">
            <h2>Create Account</h2>
            <p>Register to get started with TaskFlow.</p>
          </div>

          <form onSubmit={handleRegister} noValidate>

            <div className="register-form-group">
              <label>Full Name</label>

              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="register-form-group">
              <label>Email Address</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="register-form-group">
              <label>Password</label>

              <div className="register-password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="register-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <small className="password-hint">
                Minimum 8 characters, uppercase, lowercase and number.
                Spaces are not allowed.
              </small>
            </div>

            <div className="register-form-group">
              <label>Confirm Password</label>

              <div className="register-password-wrapper">
                <input
                  type={showConfirm ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <button
                  type="button"
                  className="register-toggle"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <p className="register-error">{error}</p>
            )}

            {success && (
              <p className="register-success">{success}</p>
            )}

            <button
              type="submit"
              className="register-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <div className="register-login-text">
            Already have an account?
            <Link to="/"> Sign In</Link>
          </div>

        </div>

      </div>
    </div>
  );
}

export default Register;