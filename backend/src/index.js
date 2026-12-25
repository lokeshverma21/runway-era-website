import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./db/db.js";
import { app } from "./app.js";

dotenv.config({
    path: "./.env"
});

const port = process.env.PORT || 1000;
let server;

connectDB()
    .then(() => {
        server = app.listen(port, () => {
            console.log(`Server is running at port ${port}`);
        });
    })
    .catch((err) => {
        console.error("MongoDB connection failed:", err?.message || err);
        process.exit(1);
    });

const gracefulShutdown = (signal) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    if (server) {
        server.close(async () => {
            try {
                await mongoose.connection.close();
            } finally {
                process.exit(0);
            }
        });
    } else {
        process.exit(0);
    }
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Promise Rejection:", reason?.message || reason);
});
process.on("uncaughtException", (error) => {
    console.error("Uncaught Exception:", error?.message || error);
    process.exit(1);
});
