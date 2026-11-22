import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ApiError,
  getEventById,
  getEventSessions,
} from "@/services/eventService";
import type { Event, Session } from "@/types/event";
import { formatDateTime, formatTime } from "@/lib/format";
import ErrorMessage from "@/components/ErrorMessage";

export const dynamic = "force-dynamic";

export default async function EventDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let event: Event;
  let sessions: Session[] = [];
  try {
    event = await getEventById(id);
    sessions = await getEventSessions(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    return <ErrorMessage message={err instanceof Error ? err.message : "Unknown error"} />;
  }

  return (
    <>
      <Link href="/events" className="back">← Back to events</Link>
      <article className="detail">
        <div className="card-top">
          <span className="badge badge-category">{event.category}</span>
          <span className={`badge ${event.isPublished ? "badge-published" : "badge-draft"}`}>
            {event.isPublished ? "Published" : "Draft"}
          </span>
        </div>
        <h1>{event.title}</h1>
        <p>{event.description}</p>
        <ul className="meta">
          <li>📍 {event.location}</li>
          <li>🗓️ {formatDateTime(event.eventDate)}</li>
        </ul>
      </article>

      <section>
        <h2>Sessions</h2>
        {sessions.length === 0 ? (
          <div className="state"><p>No sessions have been added for this event yet.</p></div>
        ) : (
          <div className="grid">
            {sessions.map((s) => (
              <article className="card" key={s.id}>
                <h3>{s.title}</h3>
                <ul className="meta">
                  <li>🕒 {formatTime(s.startsAt)} – {formatTime(s.endsAt)}</li>
                  <li>🚪 {s.room}</li>
                </ul>
                <Link className="btn btn-outline" href={`/events/${event.id}/sessions/${s.id}`}>
                  Session Details
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
