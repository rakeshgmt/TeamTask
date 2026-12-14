
const express = require("express");
const cors = require("cors");

const routes = require("./routes");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

app.use(cors());

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Debug middleware
app.use((req, res, next) => {
    console.log("Method:", req.method);
    console.log("Content-Type:", req.headers["content-type"]);
    console.log("Request Body:", req.body);
    next();
});

// Health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "TeamTask Backend API is running"
    });
});

// API routes
app.use("/api", routes);

// Error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
