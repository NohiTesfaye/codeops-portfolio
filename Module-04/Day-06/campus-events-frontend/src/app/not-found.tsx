import Link from "next/link";

export default function NotFound() {
  return (
    <div className="state">
      <h1>Not found</h1>
      <p>Sorry, we couldn&apos;t find that event or session.</p>
      <Link href="/events" className="btn btn-primary">Browse all events</Link>
    </div>
  );
}
