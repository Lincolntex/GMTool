import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Catches render-time errors so a broken component shows a readable fallback
 * instead of a blank page. The message is only shown in development; production
 * keeps the generic copy.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error', error, info.componentStack);
  }

  private handleRetry = (): void => {
    this.setState({ error: null });
  };

  render(): ReactNode {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <main className="landing">
        <div className="card narrow">
          <span className="eyebrow">Something went wrong</span>
          <h1>The app hit an unexpected error.</h1>
          <p className="muted">
            Try again, or reload the page if the problem keeps happening.
          </p>
          {import.meta.env.DEV ? (
            <p className="notice error">{error.message}</p>
          ) : null}
          <div className="error-boundary-actions">
            <button
              className="button primary"
              type="button"
              onClick={this.handleRetry}
            >
              Try again
            </button>
            <button
              className="button"
              type="button"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
          </div>
        </div>
      </main>
    );
  }
}
