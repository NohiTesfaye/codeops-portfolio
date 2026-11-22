import Link from "next/link";
import { getUpcomingEvents } from "@/services/eventService";
import type { Event } from "@/types/event";
import EventCard from "@/components/EventCard";
import ErrorMessage from "@/components/ErrorMessage";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let events: Event[] = [];
  let error = "";
  try {
    events = (await getUpcomingEvents()).slice(0, 3);
  } catch (err) {
    error = err instanceof Error ? err.message : "Unknown error";
  }

  return (
    <>
      <section className="hero">
        <h1>Discover What&apos;s Happening on Campus</h1>
        <p>Find workshops, technology events and activities.</p>
        <Link href="/events" className="btn btn-light">Explore Events</Link>
      </section>

      <section>
        <div className="section-head">
          <h2>Upcoming Events</h2>
          <Link href="/events">View All Events →</Link>
        </div>
        {error && <ErrorMessage message={error} />}
        {!error && events.length === 0 && (
          <div className="state"><p>No events found. Check back later!</p></div>
        )}
        <div className="grid">
          {events.map((e) => (
            <EventCard key={e.id} event={e} />
          ))}
        </div>
      </section>
    </>
  );
}
