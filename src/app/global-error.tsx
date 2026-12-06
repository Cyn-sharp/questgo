"use client";

// Replaces the root layout when it fails, so it brings its own document and inline styles.
export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#4f101d", fontFamily: "system-ui, sans-serif", color: "#1f1a17" }}>
        <title>QuestGo — something went wrong</title>
        <main role="alert" style={{ background: "#fff", borderRadius: 16, padding: 32, maxWidth: 400, margin: 16, textAlign: "center" }}>
          <h1 style={{ color: "#7a1f32", fontSize: 20, margin: 0 }}>QuestGo hit a snag</h1>
          <p style={{ fontSize: 14, color: "#6b625c" }}>Your quests and messages are safe. Please try again.</p>
          {error.digest && <p style={{ fontSize: 12, fontFamily: "monospace", color: "#6b625c" }}>Ref: {error.digest}</p>}
          <button type="button" onClick={() => retry()} style={{ marginTop: 8, minHeight: 44, padding: "0 20px", border: 0, borderRadius: 12, background: "#7a1f32", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Try again</button>
        </main>
      </body>
    </html>
  );
}
