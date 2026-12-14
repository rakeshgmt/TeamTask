\# TeamTask – API Contract



\## 1. Project Information



Project: TeamTask – Smart Team Task Management System



Frontend: React.js



Backend: Node.js + Express.js



Database: MongoDB + Mongoose



Authentication: JWT + bcrypt



\## 2. User Roles



\- Admin: Can manage employees and all tasks.

\- Employee: Can view assigned tasks and update their task status.



\## 3. Authentication APIs



| Method | Endpoint | Purpose |

|---|---|---|

| POST | /api/auth/register | Register an employee |

| POST | /api/auth/login | Login |

| GET | /api/auth/me | Get logged-in user |



Registration must not allow users to choose the admin role.



\## 4. User APIs



| Method | Endpoint | Purpose |

|---|---|---|

| GET | /api/users | Get all employees |

| GET | /api/users/:id | Get user details |

| PUT | /api/users/:id | Update user |

| DELETE | /api/users/:id | Delete user |



Admin-only operations must be protected.



\## 5. Task APIs



| Method | Endpoint | Purpose |

|---|---|---|

| POST | /api/tasks | Create task |

| GET | /api/tasks | Get tasks |

| GET | /api/tasks/:id | Get one task |

| PUT | /api/tasks/:id | Update task |

| DELETE | /api/tasks/:id | Delete task |

| PATCH | /api/tasks/:id/status | Update task status |



Employees can only view their assigned tasks and update their own task status.



\## 6. Dashboard APIs



| Method | Endpoint | Purpose |

|---|---|---|

| GET | /api/dashboard/admin | Admin dashboard data |

| GET | /api/dashboard/employee | Employee dashboard data |



\## 7. Task Fields



\- title

\- description

\- assignedTo

\- createdBy

\- priority: Low, Medium, High

\- status: Pending, In Progress, Completed

\- dueDate

\- createdAt



\## 8. User Fields



\- name

\- email

\- password (hashed)

\- role: admin or employee

\- createdAt



\## 9. Standard Response Format



Success:



{

&#x20; "success": true,

&#x20; "message": "Operation successful",

&#x20; "data": {}

}



Error:



{

&#x20; "success": false,

&#x20; "message": "Something went wrong"

}



\## 10. Team Development Rules



1\. Use the agreed API endpoint names.

2\. Use JSON for API request and response data.

3\. Protect private APIs using JWT authentication.

4\. Never store plain-text passwords.

5\. Work on assigned feature branches.

6\. Create pull requests to merge code into main.

7\. Coordinate with the project leader before changing shared API contracts.

