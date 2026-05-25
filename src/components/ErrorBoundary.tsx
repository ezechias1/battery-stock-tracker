import { Component, type ReactNode } from 'react';
import { storage } from '../lib/storage';

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State { return { error }; }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32 }}>
          <h1 className="page-title">Something went wrong</h1>
          <p className="page-subtitle">{this.state.error.message}</p>
          <button
            className="btn-primary"
            onClick={() => { storage.reset(); window.location.reload(); }}
          >
            Reset demo data and reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
