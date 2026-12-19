import React from "react";
import { Link } from "react-router-dom";

export default class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) {
      console.error("Unhandled UI error:", error);
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main
        role="alert"
        className="pt-28 pb-20 px-6 max-w-xl mx-auto min-h-[70vh] flex flex-col items-center justify-center text-center space-y-6"
      >
        <h1 className="font-display-lg text-3xl text-forest-green">
          Something interrupted this view
        </h1>
        <p className="font-body-md text-on-surface-variant">
          Your saved bag and account data are unchanged. Reload this page or
          return home to continue.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <button
            type="button"
            className="px-6 py-3 bg-forest-green text-white font-label-md text-xs uppercase tracking-widest rounded-lg hover:bg-primary-container transition-colors"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
          <Link
            to="/"
            onClick={() => this.setState({ hasError: false })}
            className="px-6 py-3 border border-forest-green text-forest-green font-label-md text-xs uppercase tracking-widest rounded-lg hover:bg-surface-container transition-colors"
          >
            Return home
          </Link>
        </div>
      </main>
    );
  }
}
