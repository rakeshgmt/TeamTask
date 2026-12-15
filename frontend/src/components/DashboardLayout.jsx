import { useNavigate } from "react-router-dom";
import BrandLogo from "./BrandLogo";

function DashboardLayout({ title, subtitle, reminderCount = 0, children }) {
  const navigate = useNavigate();

  let currentUser = null;
  try {
    currentUser = JSON.parse(sessionStorage.getItem("user") || "null");
  } catch {
    currentUser = null;
  }

  const role = sessionStorage.getItem("userRole") || currentUser?.role || "employee";

  const handleLogout = () => {
    sessionStorage.removeItem("authToken");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("userRole");
    navigate("/login", { replace: true });
  };

  return (
    <div className="tt-shell">
      <header className="tt-topbar">
        <div className="tt-topbar-inner">
          <BrandLogo size={38} showTagline />

          <div className="tt-topbar-actions">
            {reminderCount > 0 && (
              <span className="tt-alert-chip" title="Active deadline reminders">
                {reminderCount} Deadline Alert{reminderCount === 1 ? "" : "s"}
              </span>
            )}

            <div className="tt-user-pill">
              <span className={`tt-role-tag tt-role-${role}`}>
                {role === "admin" ? "Team Admin" : "Employee"}
              </span>
              <span className="tt-user-name">{currentUser?.name || "User"}</span>
            </div>

            <button type="button" className="tt-btn-logout" onClick={handleLogout}>
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="tt-main">
        <div className="tt-page-intro">
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;
