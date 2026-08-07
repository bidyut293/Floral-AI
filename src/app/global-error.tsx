"use client";

import { useEffect } from "react";

/**
 * Last-resort boundary — catches failures in the root layout itself, so it has
 * to render its own <html> and <body> and can't rely on any app styling or
 * components existing.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[floral-ai:global-error]", { message: error.message, digest: error.digest });
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: "2rem",
          background: "#fdfaf5",
          color: "#221912",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif",
          textAlign: "center",
        }}
      >
        <main style={{ maxWidth: "28rem" }}>
          <div
            style={{
              width: 56,
              height: 56,
              margin: "0 auto",
              borderRadius: 9999,
              background: "#c92a43",
              display: "grid",
              placeItems: "center",
              color: "#fdfaf5",
              fontSize: 26,
            }}
            aria-hidden="true"
          >
            ✿
          </div>

          <h1 style={{ marginTop: "1.5rem", fontSize: "1.75rem", letterSpacing: "-0.02em" }}>
            Floral AI is having a moment
          </h1>

          <p style={{ marginTop: "0.75rem", color: "#6b5a4d", lineHeight: 1.6 }}>
            Something went wrong at the very top of the app. Reloading usually sorts it.
          </p>

          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.75rem",
              padding: "0.85rem 1.75rem",
              borderRadius: 9999,
              border: "none",
              background: "#c92a43",
              color: "#fdfaf5",
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            Reload the page
          </button>

          {error.digest && (
            <p style={{ marginTop: "1.5rem", fontSize: "0.75rem", color: "#8a7a6d" }}>
              Reference: {error.digest}
            </p>
          )}
        </main>
      </body>
    </html>
  );
}
