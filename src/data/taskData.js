
const taskData = {
  EMP001: [
    {
      id: 1, title: "Website UI Development", description: "Design and develop the employee dashboard.", deadline: "16 December 2026", priority: "High", status: "In Progress", progress: 75,
      subtasks: [
        { title: "Create dashboard layout", status: "Completed" },
        { title: "Design employee profile", status: "Completed" },
        { title: "Develop task cards", status: "Completed" },
        { title: "Add responsive design", status: "Pending" }
      ]
    },
    {
      id: 2, title: "Employee Profile Design", description: "Create employee profile section.", deadline: "18 December 2026", priority: "Medium", status: "Completed", progress: 100,
      subtasks: [
        { title: "Design profile layout", status: "Completed" },
        { title: "Add employee details", status: "Completed" },
        { title: "Style profile section", status: "Completed" }
      ]
    },
    {
      id: 3, title: "Dashboard Responsiveness", description: "Make the dashboard responsive.", deadline: "20 December 2026", priority: "High", status: "Pending", progress: 0,
      subtasks: [
        { title: "Adjust tablet layout", status: "Pending" },
        { title: "Adjust mobile layout", status: "Pending" },
        { title: "Test responsive design", status: "Pending" }
      ]
    },
    {
      id: 4, title: "Task Card Development", description: "Develop reusable task cards.", deadline: "15 December 2026", priority: "Medium", status: "Completed", progress: 100,
      subtasks: [
        { title: "Create task card component", status: "Completed" },
        { title: "Add priority labels", status: "Completed" },
        { title: "Add progress bar", status: "Completed" }
      ]
    },
    {
      id: 5, title: "UI Testing", description: "Test the dashboard interface.", deadline: "22 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Test dashboard layout", status: "Completed" },
        { title: "Check button functionality", status: "Pending" }
      ]
    }
  ],

  EMP002: [
    {
      id: 1, title: "Server Setup", description: "Set up the backend server.", deadline: "17 December 2026", priority: "High", status: "Completed", progress: 100,
      subtasks: [
        { title: "Install server dependencies", status: "Completed" },
        { title: "Configure server", status: "Completed" }
      ]
    },
    {
      id: 2, title: "Backend Development", description: "Develop backend application logic.", deadline: "20 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Create backend structure", status: "Completed" },
        { title: "Develop business logic", status: "Pending" }
      ]
    },
    {
      id: 3, title: "API Integration", description: "Connect backend services.", deadline: "23 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Prepare API routes", status: "Pending" },
        { title: "Test API responses", status: "Pending" }
      ]
    },
    {
      id: 4, title: "Backend Testing", description: "Test backend functionality.", deadline: "26 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Perform API testing", status: "Pending" },
        { title: "Fix backend issues", status: "Pending" }
      ]
    }
  ],

  EMP003: [
    {
      id: 1, title: "Database Design", description: "Design the application database.", deadline: "18 December 2026", priority: "High", status: "Completed", progress: 100,
      subtasks: [
        { title: "Identify database entities", status: "Completed" },
        { title: "Create database schema", status: "Completed" }
      ]
    },
    {
      id: 2, title: "Table Creation", description: "Create required database tables.", deadline: "20 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Create employee table", status: "Completed" },
        { title: "Create task table", status: "Pending" }
      ]
    },
    {
      id: 3, title: "Database Integration", description: "Connect database to the application.", deadline: "23 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Configure database connection", status: "Pending" },
        { title: "Verify data access", status: "Pending" }
      ]
    },
    {
      id: 4, title: "Data Validation", description: "Validate database records.", deadline: "26 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Check required fields", status: "Pending" },
        { title: "Test data consistency", status: "Pending" }
      ]
    }
  ],

  EMP004: [
    {
      id: 1, title: "Login Page Development", description: "Develop the login interface.", deadline: "17 December 2026", priority: "High", status: "Completed", progress: 100,
      subtasks: [
        { title: "Create login form", status: "Completed" },
        { title: "Add form styling", status: "Completed" }
      ]
    },
    {
      id: 2, title: "User Authentication", description: "Implement user authentication.", deadline: "20 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Implement login validation", status: "Completed" },
        { title: "Implement authentication logic", status: "Pending" }
      ]
    },
    {
      id: 3, title: "Password Management", description: "Develop password management features.", deadline: "23 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Add password validation", status: "Pending" },
        { title: "Add password reset flow", status: "Pending" }
      ]
    },
    {
      id: 4, title: "Login Testing", description: "Test login functionality.", deadline: "26 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Test valid login", status: "Pending" },
        { title: "Test invalid login", status: "Pending" }
      ]
    }
  ],

  EMP005: [
    {
      id: 1, title: "API Planning", description: "Plan application API endpoints.", deadline: "17 December 2026", priority: "High", status: "Completed", progress: 100,
      subtasks: [
        { title: "Identify API requirements", status: "Completed" },
        { title: "Document API routes", status: "Completed" }
      ]
    },
    {
      id: 2, title: "API Development", description: "Develop REST API endpoints.", deadline: "21 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Create employee API", status: "Completed" },
        { title: "Create task API", status: "Pending" }
      ]
    },
    {
      id: 3, title: "API Documentation", description: "Document API requests and responses.", deadline: "24 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Document endpoints", status: "Pending" },
        { title: "Add request examples", status: "Pending" }
      ]
    },
    {
      id: 4, title: "API Testing", description: "Test API endpoints.", deadline: "27 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Test API requests", status: "Pending" },
        { title: "Verify API responses", status: "Pending" }
      ]
    }
  ],

  EMP006: [
    {
      id: 1, title: "UI Research", description: "Research dashboard design requirements.", deadline: "17 December 2026", priority: "Medium", status: "Completed", progress: 100,
      subtasks: [
        { title: "Review design references", status: "Completed" },
        { title: "Identify design requirements", status: "Completed" }
      ]
    },
    {
      id: 2, title: "Dashboard Wireframes", description: "Prepare dashboard wireframes.", deadline: "20 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Create dashboard wireframe", status: "Completed" },
        { title: "Create profile wireframe", status: "Pending" }
      ]
    },
    {
      id: 3, title: "UI Design", description: "Prepare visual design components.", deadline: "23 December 2026", priority: "High", status: "Pending", progress: 0,
      subtasks: [
        { title: "Select color palette", status: "Pending" },
        { title: "Design reusable components", status: "Pending" }
      ]
    },
    {
      id: 4, title: "Design Review", description: "Review and refine the design.", deadline: "26 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Review UI consistency", status: "Pending" },
        { title: "Apply design changes", status: "Pending" }
      ]
    }
  ],

  EMP007: [
    {
      id: 1, title: "Frontend Setup", description: "Prepare frontend project structure.", deadline: "17 December 2026", priority: "High", status: "Completed", progress: 100,
      subtasks: [
        { title: "Configure React project", status: "Completed" },
        { title: "Organize components", status: "Completed" }
      ]
    },
    {
      id: 2, title: "Frontend Development", description: "Develop application frontend pages.", deadline: "21 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Develop dashboard page", status: "Completed" },
        { title: "Develop task page", status: "Pending" }
      ]
    },
    {
      id: 3, title: "Component Integration", description: "Integrate reusable UI components.", deadline: "24 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Integrate navigation", status: "Pending" },
        { title: "Integrate profile section", status: "Pending" }
      ]
    },
    {
      id: 4, title: "Frontend Testing", description: "Test frontend pages.", deadline: "27 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Check page navigation", status: "Pending" },
        { title: "Fix UI issues", status: "Pending" }
      ]
    }
  ],

  EMP008: [
    {
      id: 1, title: "Test Planning", description: "Prepare application test scenarios.", deadline: "18 December 2026", priority: "High", status: "Completed", progress: 100,
      subtasks: [
        { title: "Identify test scenarios", status: "Completed" },
        { title: "Prepare test cases", status: "Completed" }
      ]
    },
    {
      id: 2, title: "Functional Testing", description: "Test application functionality.", deadline: "21 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Test login functionality", status: "Completed" },
        { title: "Test task management", status: "Pending" }
      ]
    },
    {
      id: 3, title: "Bug Reporting", description: "Identify and report application bugs.", deadline: "24 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Record identified bugs", status: "Pending" },
        { title: "Prepare bug report", status: "Pending" }
      ]
    },
    {
      id: 4, title: "Regression Testing", description: "Verify application fixes.", deadline: "27 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Retest fixed issues", status: "Pending" },
        { title: "Verify application stability", status: "Pending" }
      ]
    }
  ],

  EMP009: [
    {
      id: 1, title: "Project Documentation", description: "Prepare project overview documentation.", deadline: "18 December 2026", priority: "Medium", status: "Completed", progress: 100,
      subtasks: [
        { title: "Write project introduction", status: "Completed" },
        { title: "Document project objectives", status: "Completed" }
      ]
    },
    {
      id: 2, title: "Technical Documentation", description: "Document application architecture.", deadline: "21 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Document frontend structure", status: "Completed" },
        { title: "Document backend structure", status: "Pending" }
      ]
    },
    {
      id: 3, title: "User Guide", description: "Prepare a guide for application users.", deadline: "24 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Write login instructions", status: "Pending" },
        { title: "Write dashboard instructions", status: "Pending" }
      ]
    },
    {
      id: 4, title: "Documentation Review", description: "Review and finalize documents.", deadline: "27 December 2026", priority: "Low", status: "Pending", progress: 0,
      subtasks: [
        { title: "Check document accuracy", status: "Pending" },
        { title: "Finalize documentation", status: "Pending" }
      ]
    }
  ],

  EMP010: [
    {
      id: 1, title: "Notification Planning", description: "Identify application notification requirements.", deadline: "18 December 2026", priority: "Medium", status: "Completed", progress: 100,
      subtasks: [
        { title: "Identify notification events", status: "Completed" },
        { title: "Plan notification messages", status: "Completed" }
      ]
    },
    {
      id: 2, title: "Notification Module", description: "Develop application notifications.", deadline: "22 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Create notification interface", status: "Completed" },
        { title: "Implement notification logic", status: "Pending" }
      ]
    },
    {
      id: 3, title: "Task Alerts", description: "Create task deadline alerts.", deadline: "25 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Create deadline alerts", status: "Pending" },
        { title: "Test alert messages", status: "Pending" }
      ]
    },
    {
      id: 4, title: "Notification Testing", description: "Test notification delivery.", deadline: "28 December 2026", priority: "Low", status: "Pending", progress: 0,
      subtasks: [
        { title: "Test notification triggers", status: "Pending" },
        { title: "Verify notification display", status: "Pending" }
      ]
    }
  ],

  EMP011: [
    {
      id: 1, title: "Integration Planning", description: "Plan application integration activities.", deadline: "18 December 2026", priority: "High", status: "Completed", progress: 100,
      subtasks: [
        { title: "Review application modules", status: "Completed" },
        { title: "Prepare integration plan", status: "Completed" }
      ]
    },
    {
      id: 2, title: "Module Integration", description: "Integrate frontend and backend modules.", deadline: "22 December 2026", priority: "High", status: "In Progress", progress: 50,
      subtasks: [
        { title: "Connect frontend and backend", status: "Completed" },
        { title: "Integrate database services", status: "Pending" }
      ]
    },
    {
      id: 3, title: "Deployment Preparation", description: "Prepare application for deployment.", deadline: "25 December 2026", priority: "Medium", status: "Pending", progress: 0,
      subtasks: [
        { title: "Prepare deployment configuration", status: "Pending" },
        { title: "Check environment settings", status: "Pending" }
      ]
    },
    {
      id: 4, title: "Final Deployment", description: "Deploy and verify the application.", deadline: "28 December 2026", priority: "High", status: "Pending", progress: 0,
      subtasks: [
        { title: "Deploy application", status: "Pending" },
        { title: "Verify deployed application", status: "Pending" }
      ]
    }
  ]
};

export default taskData;
