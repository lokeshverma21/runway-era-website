import { ApiError } from "../utils/ApiError.js";


// 404 Middleware for unknown routes
export const notFound = (req, res, next) => {
    next(new ApiError(404, "Route not found"));
};

// Global Error Handling Middleware
export const errorHandler = (err, req, res, next) => {
    if (err instanceof ApiError) {
        return res.status(err.statusCode).json({
            statusCode: err.statusCode,
            data: err.data,
            success: err.success,
            message: err.message,
            errors: err.errors
        });
    }

    if (err?.name === "CastError") {
        return res.status(400).json({
            statusCode: 400,
            data: null,
            success: false,
            message: "Invalid resource identifier",
            errors: []
        });
    }

    if (err?.name === "ValidationError") {
        return res.status(400).json({
            statusCode: 400,
            data: null,
            success: false,
            message: "Validation failed",
            errors: Object.values(err.errors || {}).map((e) => e.message)
        });
    }

    if (err?.name === "TokenExpiredError") {
        return res.status(401).json({
            statusCode: 401,
            data: null,
            success: false,
            message: "Session expired, please login again!",
            errors: []
        });
    }

    if (err?.name === "JsonWebTokenError") {
        return res.status(401).json({
            statusCode: 401,
            data: null,
            success: false,
            message: "Invalid authentication token",
            errors: []
        });
    }

    if (err?.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            statusCode: 400,
            data: null,
            success: false,
            message: "Uploaded file exceeds size limit",
            errors: []
        });
    }

    if (err?.statusCode === 403 || err?.message === "Not allowed by CORS") {
        return res.status(403).json({
            statusCode: 403,
            data: null,
            success: false,
            message: "Origin not allowed",
            errors: []
        });
    }

    if (process.env.NODE_ENV !== "production") {
        console.error(err);
    } else {
        console.error("Unhandled error:", err?.message || "Unknown error");
    }

    return res.status(500).json({
        statusCode: 500,
        data: null,
        success: false,
        message: "Internal Server Error",
    });
};
