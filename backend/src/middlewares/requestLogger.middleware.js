import crypto from "node:crypto";

/**
 * Structured request logger that attaches an X-Request-Id header and emits
 * JSON logs in production. Never logs Authorization headers, cookies, tokens,
 * passwords, or request bodies.
 */
export function requestLogger(req, res, next) {
    const requestId = req.headers["x-request-id"] || crypto.randomUUID();
    const start = Date.now();
    res.setHeader("X-Request-Id", requestId);

    res.on("finish", () => {
        const entry = {
            level: res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info",
            requestId,
            method: req.method,
            path: req.originalUrl.split("?")[0],
            status: res.statusCode,
            durationMs: Date.now() - start,
            timestamp: new Date().toISOString(),
        };

        if (process.env.NODE_ENV === "production") {
            console.log(JSON.stringify(entry));
        } else if (process.env.NODE_ENV !== "test") {
            console.log(`[${entry.method}] ${entry.path} ${entry.status} (${entry.durationMs}ms)`);
        }
    });

    next();
}
