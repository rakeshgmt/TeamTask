const jwt = require("jsonwebtoken");

// Verify JWT token
const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authorization token is required"
            });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = {
            id: decoded.id,
            role: decoded.role
        };

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

// Role-based authorization (e.g. authorizeRoles("admin") or authorizeRoles("admin", "employee"))
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Forbidden. You do not have permission"
            });
        }
        next();
    };
};

// Shortcut for admin-only routes
const isAdmin = authorizeRoles("admin");

// Attach properties so both require(...) and destructuring { verifyToken, authorizeRoles } work
verifyToken.verifyToken = verifyToken;
verifyToken.authorizeRoles = authorizeRoles;
verifyToken.isAdmin = isAdmin;

module.exports = verifyToken;