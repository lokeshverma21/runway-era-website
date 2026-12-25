import { Component } from "react";
import { reportError } from "@/utils/errorMonitor";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    reportError(error, { source: "ErrorBoundary", componentStack: info?.componentStack });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleHome = () => {
    window.location.assign("/");
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-6 text-center text-foreground">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
            Runway Era
          </p>
          <h1 className="font-display mt-3 text-3xl sm:text-4xl font-bold text-foreground">
            Something went wrong.
          </h1>
          <p className="mt-3 max-w-md text-sm text-foreground-muted">
            We encountered an unexpected error rendering this page. Please reload or return home.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-[2px] border border-primary bg-primary px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground hover:bg-neutral-800 cursor-pointer"
            >
              Reload Page
            </button>
            <button
              type="button"
              onClick={this.handleHome}
              className="rounded-[2px] border border-border-strong bg-background px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-foreground hover:bg-surface-muted cursor-pointer"
            >
              Go Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
