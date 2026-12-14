
import React, { useState } from "react";
import EmployeeDashboard from "./components/EmployeeDashboard";
import employees from "./data/employeeData";

function App() {
  const [selectedEmployee, setSelectedEmployee] = useState("EMP001");

  return (
    <div>
      <div style={{ padding: "15px 35px", background: "#eaf0ff" }}>
        <h3>TeamTask – 11 Employees</h3>

        <label htmlFor="employeeSelect">Select Employee: </label>

        <select
          id="employeeSelect"
          value={selectedEmployee}
          onChange={(e) => setSelectedEmployee(e.target.value)}
          style={{ padding: "8px", marginLeft: "10px" }}
        >
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.name}
            </option>
          ))}
        </select>
      </div>

      <EmployeeDashboard employeeId={selectedEmployee} />
    </div>
  );
}

export default App;
