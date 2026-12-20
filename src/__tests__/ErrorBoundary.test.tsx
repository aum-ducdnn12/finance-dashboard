/**
 * UI tests for ErrorBoundary.
 *
 * ErrorBoundary is a class component — it cannot be tested with hooks.
 * We exercise it by rendering a child that throws, then verifying the
 * fallback UI and the Retry button reset.
 *
 * React logs an error to the console when a boundary catches; we silence
 * that with a spy so test output stays clean.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** A child that renders normally. */
function StableChild() {
  return <p>All good</p>;
}

/** A child that always throws during render. */
function ThrowingChild({ message = 'boom' }: { message?: string }): never {
  throw new Error(message);
}

// Silence the React error boundary console.error spam in test output.
beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

// ---------------------------------------------------------------------------
// Normal render (no error)
// ---------------------------------------------------------------------------

describe('ErrorBoundary — normal render', () => {
  it('renders children when nothing throws', () => {
    render(
      <ErrorBoundary>
        <StableChild />
      </ErrorBoundary>,
    );
    expect(screen.getByText('All good')).toBeInTheDocument();
  });

  it('does not render the fallback UI when nothing throws', () => {
    render(
      <ErrorBoundary>
        <StableChild />
      </ErrorBoundary>,
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Error caught
// ---------------------------------------------------------------------------

describe('ErrorBoundary — error caught', () => {
  it('shows the default fallback alert when a child throws', () => {
    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('shows the standard error title', () => {
    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>,
    );
    expect(
      screen.getByText(/something went wrong/i),
    ).toBeInTheDocument();
  });

  it('displays the thrown error message in the fallback', () => {
    render(
      <ErrorBoundary>
        <ThrowingChild message="chart render failed" />
      </ErrorBoundary>,
    );
    expect(screen.getByText('chart render failed')).toBeInTheDocument();
  });

  it('renders a custom fallback node when one is provided', () => {
    render(
      <ErrorBoundary fallback={<p>Custom fallback</p>}>
        <ThrowingChild />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Custom fallback')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('does not render children after an error', () => {
    render(
      <ErrorBoundary>
        <ThrowingChild message="oops" />
      </ErrorBoundary>,
    );
    // The throwing child renders nothing (it threw), and the fallback is shown
    expect(screen.queryByText('All good')).not.toBeInTheDocument();
  });

  it('shows a Retry button in the default fallback', () => {
    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Retry button
// ---------------------------------------------------------------------------

describe('ErrorBoundary — Retry button', () => {
  it('clicking Retry clears the error state and attempts to re-render children', async () => {
    const user = userEvent.setup();

    // We need a child that can be toggled between throwing and not.
    // The simplest approach: render a stable child after retry by wrapping
    // in a component that controls whether the error boundary re-mounts.
    let shouldThrow = true;

    function MaybeThrow() {
      if (shouldThrow) throw new Error('temporary error');
      return <p>Recovered</p>;
    }

    render(
      <ErrorBoundary>
        <MaybeThrow />
      </ErrorBoundary>,
    );

    // Error state is active
    expect(screen.getByRole('alert')).toBeInTheDocument();

    // Stop throwing, then click Retry
    shouldThrow = false;
    await user.click(screen.getByRole('button', { name: /retry/i }));

    // After retry the boundary re-renders — children render successfully
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Recovered')).toBeInTheDocument();
  });
});
