import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

const adminAuth = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : req.headers.token;

    if (!token) {
        throw new ApiError(401, "Not authorized, login again!");
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (
            !decoded ||
            typeof decoded !== "object" ||
            decoded.sub !== "admin" ||
            decoded.role !== "admin"
        ) {
            throw new ApiError(401, "Not authorized admin login!");
        }

        req.user = { sub: decoded.sub, role: decoded.role };
        next();
    } catch (error) {
        if (error instanceof ApiError) throw error;
        if (error?.name === "TokenExpiredError") {
            throw new ApiError(401, "Admin session expired, please login again!");
        }
        throw new ApiError(401, "Not authorized admin login!");
    }
});

export default adminAuth