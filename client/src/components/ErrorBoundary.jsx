import { Component } from 'react';
import Button from './Button.jsx';

// Shows a message instead of a blank page if a component crashes.
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <main role="alert" className="mx-auto max-w-xl px-6 py-16">
        <h1 className="text-2xl font-bold text-slate-900">This page could not be shown</h1>
        <p className="mt-3 mb-6 text-slate-700">
          Your saved data is safe. Reload the page to try again.
        </p>
        <Button onClick={() => window.location.reload()}>Reload page</Button>
      </main>
    );
  }
}
