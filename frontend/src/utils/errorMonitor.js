const REPORTING_URL = import.meta.env.VITE_ERROR_REPORTING_URL || "";

export function reportError(error, context = {}) {
  const payload = {
    message: error?.message || String(error || "Unknown error"),
    stack: import.meta.env.DEV ? error?.stack : undefined,
    url: typeof window !== "undefined" ? window.location.href : "",
    timestamp: new Date().toISOString(),
    ...context,
  };

  if (import.meta.env.DEV) {
    console.error("[RunwayEra ErrorMonitor]", payload);
  }

  if (REPORTING_URL && typeof navigator !== "undefined" && navigator.sendBeacon) {
    try {
      const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      navigator.sendBeacon(REPORTING_URL, blob);
    } catch {
      // Never throw inside the error reporter
    }
  }
}

export function initErrorMonitoring() {
  if (typeof window === "undefined") return;

  window.addEventListener("error", (event) => {
    reportError(event.error || event.message, { source: "window.error" });
  });

  window.addEventListener("unhandledrejection", (event) => {
    reportError(event.reason, { source: "unhandledrejection" });
  });
}
