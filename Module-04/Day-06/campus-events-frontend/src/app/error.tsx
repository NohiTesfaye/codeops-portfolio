"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="state">
      <h1>Something went wrong</h1>
      <p>We couldn&apos;t load this page. Please check that the backend is running.</p>
      <button className="btn btn-primary" onClick={reset}>Try again</button>
    </div>
  );
}
