
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TeamTask Backend is running successfully!"
    });
});

app.use("/api/tasks", require("./routes/taskRoutes"));

// Server configuration
const PORT = process.env.PORT || 5000;

// Connect database, then start server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
        console.log(`TeamTask server running on port ${PORT}`);
    });
};

startServer();

