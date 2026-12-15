<h1 align="center">✅ TeamTask</h1>
<p align="center"><b>Smart Team Task Management System</b></p>
<p align="center">Plan work, assign tasks and track progress, all in one simple place.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-React.js-61DAFB?logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-orange" />
</p>

---

## 💡 About the Project

Managing a team's work over chats and sticky notes gets messy fast. **TeamTask** fixes that.

Admins can add employees, create tasks, assign them and see how the team is doing through a live dashboard. Employees simply log in and see what they need to do, what's due soon and how much they've completed.

## ✨ What You Can Do

**👩‍💼 As an Admin**
- See total employees, total tasks, and completed vs. pending work at a glance
- Create, edit, delete and assign tasks
- Add and manage employees
- Search and filter tasks by status, priority or person

**👨‍💻 As an Employee**
- View your assigned tasks in one place
- Check deadlines and priorities
- Update task status and track your progress
- Manage your own profile

**🔐 Secure by Design**
- Passwords are hashed with bcrypt
- Login sessions use JWT tokens
- Every user lands on the right dashboard for their role

## 🛠️ Built With

| Part           | Technology                     |
| -------------- | ------------------------------ |
| Frontend       | React.js, CSS, Axios, Recharts |
| Backend        | Node.js, Express.js            |
| Database       | MongoDB Atlas, Mongoose        |
| Authentication | JWT, bcrypt                    |
| Testing        | Postman                        |

## 📁 Folder Structure

```
TeamTask/
├── backend/
│   ├── config/         # Database connection
│   ├── controllers/    # Auth and task logic
│   ├── middleware/     # Auth check, error handling
│   ├── models/         # User and Task schemas
│   ├── routes/         # API routes
│   ├── app.js
│   └── server.js
├── frontend/
│   └── src/
|       ├── Assets/     # images
│       ├── components/ # Auth, admin, employee, tasks, users
|       ├── hooks/      # Toast Notification
│       ├── services/   # Axios API calls
|       ├── pages/      # login, register, Admin , Employess
│       └── styles/
├── docs/               # Guides, reports and API docs
└── README.md
```

## 🚀 Getting Started

**You'll need:** Node.js (v16 or higher), npm, a MongoDB Atlas account and Git.

**1. Clone the project**
```bash
git clone https://github.com/<your-username>/teamtask.git
cd teamtask
```

**2. Start the backend** (runs on `http://localhost:5000`)
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

**3. Start the frontend** (runs on `http://localhost:3000`)
```bash
cd frontend
npm install
cp .env.example .env
npm start
```

### 🔑 Environment Variables

Create a `.env` file in each folder using the values below.

**backend/.env**
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

**frontend/.env**
```env
REACT_APP_API_URL=http://localhost:5000/api
```

> ⚠️ Never upload your `.env` files to GitHub. Keep them in `.gitignore`.

## 👥 User Roles

| Role         | What they can do                                              | Lands on              |
| ------------ | ------------------------------------------------------------- | --------------------- |
| **Admin**    | Manage employees, create and assign tasks, view statistics    | `/admin/dashboard`    |
| **Employee** | View assigned tasks, update status, manage their profile      | `/employee/dashboard` |

## 📚 Documentation

Everything you need to understand, use and test the project is inside the [`docs/`](docs/) folder.

| Document                          | What's inside                                                    |
| --------------------------------- | --------------------------------------------------------------   |
| 📖 **[User Guide](docs/TeamTask_User_Guide.pdf)**        | Step-by-step help on using TeamTask as an admin or employee      |
| 🔌 **[API Documentation](docs/TeamTask_API_Documentation.pdf)** | All endpoints, request and response formats, access rules        |
| 🧪 **[Testing Report](docs/TeamTask_Testing_Report.pdf)**    | Postman test cases and results for login, registration and tasks |
| 🐞 **[Bug Reports](docs/TeamTask_UI_Bug_Tracker.xlsx)**       | Issues found during testing and how they were fixed              |


## 🌐 Deployment

| Part     | Platform         |
| -------- | ---------------- |
| Frontend | Vercel / Netlify |
| Backend  | Render / Railway |
| Database | MongoDB Atlas    |

🔗 **Live demo:** https://frontend-zeta-sandy-35.vercel.app

## 🤝 Contributing

1. Create a branch: `git checkout -b feature/your-feature`
2. Commit your changes: `git commit -m "Add: your feature"`
3. Push it and open a Pull Request to `main`

## 📄 License

Built for learning purposes and released under the [MIT License](LICENSE).

---

<p align="center">Made with ❤️ by the TeamTask team</p>