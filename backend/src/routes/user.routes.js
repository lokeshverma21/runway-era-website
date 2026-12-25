import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { adminLogin, loginUser, registerUser } from "../controllers/user.controller.js";

const router = Router();

const authRateLimiter = (message) =>
    rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 20,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
            statusCode: 429,
            data: null,
            success: false,
            message,
            errors: []
        }
    });

router.route("/register").post(
    authRateLimiter("Too many registration attempts. Please try again later."),
    registerUser
);
router.route("/login").post(
    authRateLimiter("Too many login attempts. Please try again later."),
    loginUser
);
router.route("/admin").post(
    authRateLimiter("Too many admin login attempts. Please try again later."),
    adminLogin
);

export default router;