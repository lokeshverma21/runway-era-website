import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import { rateLimit } from "express-rate-limit";
import { notFound, errorHandler } from "./middlewares/error.middleware.js";
import { requestLogger } from "./middlewares/requestLogger.middleware.js";

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet());
app.use(requestLogger);

const allowedOrigins = process.env.CORS_ORIGIN?.split(",").map(origin => origin.trim()).filter(Boolean) || [];

app.use(
    cors({
        origin: function (origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            } else {
                const err = new Error("Not allowed by CORS");
                err.statusCode = 403;
                callback(err);
            }
        },
        credentials: true,
    })
);

const apiRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.API_RATE_LIMIT_MAX) || 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        statusCode: 429,
        data: null,
        success: false,
        message: "Too many requests. Please slow down and try again shortly.",
        errors: [],
    },
});

app.use("/api/v1", apiRateLimiter);

app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true, limit: "20kb" }));
app.use(express.static("public"));

app.use(cookieParser());

// Healthcheck endpoint for uptime monitoring and deployment probes
app.get("/api/v1/health", (req, res) => {
    const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];
    const readyState = mongoose.connection.readyState;
    res.status(200).json({
        status: "ok",
        uptimeSeconds: Math.round(process.uptime()),
        dbState: dbStates[readyState] || "unknown",
        timestamp: new Date().toISOString(),
    });
});




// Routes
import userRouter from "./routes/user.routes.js";
import productRouter from "./routes/product.routes.js";
import cartRouter from "./routes/cart.routes.js";
import orderRouter from "./routes/order.routes.js";
import dashboardRouter from "./routes/dashboard.routes.js";

app.use("/api/v1/users", userRouter);
app.use("/api/v1/products", productRouter);
app.use("/api/v1/cart", cartRouter);
app.use("/api/v1/orders", orderRouter)
app.use("/api/v1/dashboard", dashboardRouter)



// Middleware for handling 404 errors
app.use(notFound);

// Global error handler
app.use(errorHandler);

export { app };