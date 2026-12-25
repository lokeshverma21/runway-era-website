import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error("[Admin ErrorBoundary]", error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-surface px-6 text-center text-foreground">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
            Admin Studio
          </p>
          <h1 className="font-display mt-3 text-3xl font-bold text-foreground">
            Something went wrong.
          </h1>
          <p className="mt-2 max-w-md text-sm text-foreground-muted">
            An unexpected error occurred in the admin panel. Please reload the page.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-[2px] border border-primary bg-primary px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground hover:bg-neutral-800 cursor-pointer"
          >
            Reload Admin
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
