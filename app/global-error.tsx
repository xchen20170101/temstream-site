'use client';

/**
 * Last-resort error boundary: catches errors thrown in the root layout
 * itself. It must render its own <html>/<body> because the root layout
 * does not provide them (they live in app/[locale]/layout.tsx).
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="zh">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#06070d',
          color: '#e2e8f0',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
        }}
      >
        <div style={{ padding: 24 }}>
          <p style={{ fontSize: 48, fontWeight: 700, margin: 0 }}>500</p>
          <h1 style={{ fontSize: 20, margin: '16px 0 8px' }}>
            页面出了点问题 · Something went wrong
          </h1>
          <p style={{ fontSize: 14, color: '#94a3b8', margin: 0 }}>
            请稍后重试。Please try again later.
          </p>
          {error.digest && (
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 8 }}>
              Error ID: {error.digest}
            </p>
          )}
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: 24,
              padding: '10px 20px',
              borderRadius: 999,
              border: 'none',
              cursor: 'pointer',
              background: 'linear-gradient(90deg, #8b5cf6, #22d3ee)',
              color: '#fff',
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            重试 · Try again
          </button>
        </div>
      </body>
    </html>
  );
}
