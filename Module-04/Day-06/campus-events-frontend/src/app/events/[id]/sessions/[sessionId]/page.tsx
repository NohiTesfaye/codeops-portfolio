import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError, getEventById, getSession } from "@/services/eventService";
import type { Event, Session } from "@/types/event";
import { formatDateTime } from "@/lib/format";
import ErrorMessage from "@/components/ErrorMessage";

export const dynamic = "force-dynamic";

export default async function SessionPage({
  params,
}: {
  params: Promise<{ id: string; sessionId: string }>;
}) {
  const { id, sessionId } = await params;

  let session: Session;
  let event: Event;
  try {
    session = await getSession(id, sessionId);
    event = await getEventById(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    return <ErrorMessage message={err instanceof Error ? err.message : "Unknown error"} />;
  }

  return (
    <>
      <Link href={`/events/${event.id}`} className="back">← Back to {event.title}</Link>
      <article className="detail">
        <h1>{session.title}</h1>
        <ul className="meta">
          <li>▶️ Starts: {formatDateTime(session.startsAt)}</li>
          <li>⏹️ Ends: {formatDateTime(session.endsAt)}</li>
          <li>🚪 Room: {session.room}</li>
        </ul>
      </article>

      <section className="card related">
        <h3>Related event</h3>
        <p><strong>{event.title}</strong></p>
        <p className="muted">{event.description}</p>
        <ul className="meta">
          <li>📍 {event.location}</li>
          <li>🗓️ {formatDateTime(event.eventDate)}</li>
        </ul>
        <Link className="btn btn-outline" href={`/events/${event.id}`}>View Event</Link>
      </section>
    </>
  );
}
