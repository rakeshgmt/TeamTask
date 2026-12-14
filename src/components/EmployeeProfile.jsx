
import React from "react";

function EmployeeProfile({ employee }) {
  return (
    <div className="employee-profile">

      <h3>Employee Profile</h3>

      <div className="profile-details">

        <div className="profile-avatar">
          {employee.name.charAt(0)}
        </div>

        <div className="profile-info">
          <h4>{employee.name}</h4>
          <p>{employee.role}</p>
        </div>

      </div>

      <div className="profile-data">
        <p>
          <strong>Name:</strong> {employee.name}
        </p>

        <p>
          <strong>Role:</strong> {employee.role}
        </p>

        <p>
          <strong>Department:</strong> {employee.department}
        </p>
      </div>

    </div>
  );
}

export default EmployeeProfile;
