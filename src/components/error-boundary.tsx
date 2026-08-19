"use client";

import React from "react";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 bg-red-900/50 text-white rounded-md m-4 border border-red-500">
          <h2 className="text-lg font-bold">Something went wrong.</h2>
          <pre className="mt-2 text-xs whitespace-pre-wrap">{this.state.error?.message}</pre>
          <pre className="mt-2 text-xs whitespace-pre-wrap">{this.state.error?.stack}</pre>
          <button
            className="mt-4 px-4 py-2 bg-red-600 rounded"
            onClick={() => this.setState({ hasError: false })}
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
