import Link from "next/link";
import type { Event } from "@/types/event";
import { formatDateTime } from "@/lib/format";

export default function EventCard({ event }: { event: Event }) {
  return (
    <article className="card">
      <div className="card-top">
        <span className="badge badge-category">{event.category}</span>
        <span className={`badge ${event.isPublished ? "badge-published" : "badge-draft"}`}>
          {event.isPublished ? "Published" : "Draft"}
        </span>
      </div>
      <h3>{event.title}</h3>
      <p className="muted clamp">{event.description}</p>
      <ul className="meta">
        <li>📍 {event.location}</li>
        <li>🗓️ {formatDateTime(event.eventDate)}</li>
      </ul>
      <Link className="btn btn-outline" href={`/events/${event.id}`}>
        View Details
      </Link>
    </article>
  );
}
