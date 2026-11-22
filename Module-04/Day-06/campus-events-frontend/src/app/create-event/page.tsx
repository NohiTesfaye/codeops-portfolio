import CreateEventForm from "@/components/CreateEventForm";
import RequireAuth from "@/components/RequireAuth";

export default function CreateEventPage() {
  return (
    <>
      <h1>Create Event</h1>
      <RequireAuth next="/create-event">
        <CreateEventForm />
      </RequireAuth>
    </>
  );
}
