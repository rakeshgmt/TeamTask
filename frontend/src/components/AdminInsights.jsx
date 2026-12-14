function AdminInsights({ stats = {}, insights = {} }) {
  const total = stats.totalTasks || 0;
  const todo = stats.todoTasks || 0;
  const inProgress = stats.inProgressTasks || 0;
  const completed = stats.completedTasks || 0;
  const completionRate = stats.completionRate || 0;
  const avgProgress = stats.avgProgress || 0;

  const priority = insights.priorityBreakdown || { high: 0, medium: 0, low: 0 };
  const workload = insights.employeeWorkload || [];

  // SVG Donut geometry
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const completedArc = total ? (completed / total) * circumference : 0;
  const inProgressArc = total ? (inProgress / total) * circumference : 0;
  const todoArc = total ? (todo / total) * circumference : 0;

  const maxEmployeeTasks = Math.max(1, ...workload.map((e) => e.total || 0));

  return (
    <section className="tt-insights-grid">
      {/* Status Distribution Donut */}
      <div className="tt-card tt-insight-card">
        <div className="tt-insight-head">
          <h3>Task Status Breakdown</h3>
          <span className="tt-badge tt-badge-indigo">{total} Total</span>
        </div>

        <div className="tt-donut-wrap">
          <svg viewBox="0 0 150 150" className="tt-donut-svg" aria-label="Task status chart">
            <circle cx="75" cy="75" r={radius} className="tt-donut-track" />
            {total > 0 && (
              <>
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  className="tt-donut-seg tt-seg-completed"
                  strokeDasharray={`${completedArc} ${circumference}`}
                  strokeDashoffset={0}
                />
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  className="tt-donut-seg tt-seg-progress"
                  strokeDasharray={`${inProgressArc} ${circumference}`}
                  strokeDashoffset={-completedArc}
                />
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  className="tt-donut-seg tt-seg-todo"
                  strokeDasharray={`${todoArc} ${circumference}`}
                  strokeDashoffset={-(completedArc + inProgressArc)}
                />
              </>
            )}
            <text x="75" y="71" textAnchor="middle" className="tt-donut-pct">
              {completionRate}%
            </text>
            <text x="75" y="89" textAnchor="middle" className="tt-donut-sub">
              Completed
            </text>
          </svg>

          <div className="tt-legend">
            <div className="tt-legend-row">
              <span className="tt-dot tt-dot-emerald" />
              <span>Completed</span>
              <strong>{completed}</strong>
            </div>
            <div className="tt-legend-row">
              <span className="tt-dot tt-dot-cyan" />
              <span>In Progress</span>
              <strong>{inProgress}</strong>
            </div>
            <div className="tt-legend-row">
              <span className="tt-dot tt-dot-violet" />
              <span>To Do</span>
              <strong>{todo}</strong>
            </div>
            <div className="tt-legend-row tt-legend-divider">
              <span>Average Task Progress</span>
              <strong>{avgProgress}%</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Priority & Operational Insights */}
      <div className="tt-card tt-insight-card">
        <div className="tt-insight-head">
          <h3>Priority & Execution Health</h3>
          <span className="tt-badge tt-badge-cyan">{avgProgress}% Avg Progress</span>
        </div>

        <div className="tt-bars-list">
          {[
            { label: "High Priority", value: priority.high || 0, cls: "tt-bar-rose" },
            { label: "Medium Priority", value: priority.medium || 0, cls: "tt-bar-amber" },
            { label: "Low Priority", value: priority.low || 0, cls: "tt-bar-cyan" },
          ].map((item) => {
            const pct = total ? Math.round((item.value / total) * 100) : 0;
            return (
              <div key={item.label} className="tt-bar-item">
                <div className="tt-bar-label">
                  <span>{item.label}</span>
                  <strong>
                    {item.value} ({pct}%)
                  </strong>
                </div>
                <div className="tt-bar-track">
                  <div className={`tt-bar-fill ${item.cls}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="tt-health-pills">
          <div className="tt-health-pill">
            <span>Unassigned</span>
            <strong>{stats.unassignedTasks || 0}</strong>
          </div>
          <div className="tt-health-pill">
            <span>Overdue</span>
            <strong className="tt-text-rose">{stats.overdueTasks || 0}</strong>
          </div>
          <div className="tt-health-pill">
            <span>Due ≤ 48h</span>
            <strong className="tt-text-amber">{stats.dueSoonTasks || 0}</strong>
          </div>
        </div>
      </div>

      {/* Team Workload Chart */}
      <div className="tt-card tt-insight-card">
        <div className="tt-insight-head">
          <h3>Team Workload Chart</h3>
          <span className="tt-badge tt-badge-emerald">{workload.length} Active Members</span>
        </div>

        {workload.length === 0 ? (
          <div className="tt-empty">No employees registered yet to display workload.</div>
        ) : (
          <div className="tt-workload-list">
            {workload.map((member) => {
              const activePct = Math.round((member.active / maxEmployeeTasks) * 100);
              const donePct = Math.round((member.completed / maxEmployeeTasks) * 100);
              return (
                <div key={member._id} className="tt-workload-row">
                  <div className="tt-workload-meta">
                    <span className="tt-workload-name">{member.name}</span>
                    <span className="tt-workload-counts">
                      {member.completed} done · {member.active} active
                    </span>
                  </div>
                  <div className="tt-stacked-track">
                    <div
                      className="tt-stacked-done"
                      style={{ width: `${donePct}%` }}
                      title={`${member.completed} completed`}
                    />
                    <div
                      className="tt-stacked-active"
                      style={{ width: `${activePct}%` }}
                      title={`${member.active} active`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default AdminInsights;
