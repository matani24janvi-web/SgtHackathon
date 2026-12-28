import { Component } from 'react';

// Keep an unexpected dashboard error from leaving the caregiver on a blank page.
export default class CaregiverErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error('Caregiver dashboard error', error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="min-h-screen app-aura p-6">
        <section className="max-w-md mx-auto rounded-2xl bg-white p-6 space-y-3">
          <h1 className="text-xl font-bold">Caregiver dashboard could not load</h1>
          <p className="text-sm">Return to sign in and try again. Your saved records remain in the database.</p>
          <button className="rounded-xl bg-purple-800 px-4 py-2 text-white" onClick={() => {
            this.setState({ failed: false });
            this.props.onReturn();
          }}>Return to dashboard selection</button>
        </section>
      </main>
    );
  }
}
