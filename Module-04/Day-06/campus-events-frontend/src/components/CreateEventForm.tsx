"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApiError, createEvent } from "@/services/eventService";

const CATEGORIES = ["technology", "career", "sports", "culture", "arts"];

const EMPTY = {
  title: "",
  description: "",
  location: "",
  eventDate: "",
  category: "technology",
  isPublished: false,
};

type FormState = typeof EMPTY;
type Errors = Partial<Record<keyof FormState, string>>;

export default function CreateEventForm() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [created, setCreated] = useState<{ id: string; title: string } | null>(null);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validate(): Errors {
    const e: Errors = {};
    if (!form.title.trim()) e.title = "Title is required.";
    if (!form.description.trim()) e.description = "Description is required.";
    if (!form.location.trim()) e.location = "Location is required.";
    if (!form.eventDate) e.eventDate = "Please choose a date and time.";
    if (!form.category.trim()) e.category = "Category is required.";
    return e;
  }

  async function handleSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setApiError("");
    setCreated(null);

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const event = await createEvent({
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        eventDate: new Date(form.eventDate).toISOString(),
        category: form.category.trim(),
        isPublished: form.isPublished,
      });
      setCreated({ id: event.id, title: event.title });
      setForm(EMPTY);
      router.refresh(); // make sure event lists show the new event
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setApiError("Your session has expired. Please log in again to create events.");
      } else {
        setApiError(err instanceof Error ? err.message : "Could not create the event.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {created && (
        <div className="alert alert-success" role="status">
          ✅ Event “{created.title}” was created successfully.{" "}
          <Link href={`/events/${created.id}`}>View event</Link>
        </div>
      )}
      {apiError && (
        <div className="alert alert-error" role="alert">{apiError}</div>
      )}

      <label>
        Title
        <input className="input" value={form.title} onChange={(e) => update("title", e.target.value)} />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>

      <label>
        Description
        <textarea className="input" rows={4} value={form.description} onChange={(e) => update("description", e.target.value)} />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </label>

      <label>
        Location
        <input className="input" value={form.location} onChange={(e) => update("location", e.target.value)} />
        {errors.location && <span className="field-error">{errors.location}</span>}
      </label>

      <label>
        Event date
        <input type="datetime-local" className="input" value={form.eventDate} onChange={(e) => update("eventDate", e.target.value)} />
        {errors.eventDate && <span className="field-error">{errors.eventDate}</span>}
      </label>

      <label>
        Category
        <select className="input" value={form.category} onChange={(e) => update("category", e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        {errors.category && <span className="field-error">{errors.category}</span>}
      </label>

      <label className="checkbox">
        <input type="checkbox" checked={form.isPublished} onChange={(e) => update("isPublished", e.target.checked)} />
        Published
      </label>

      <button className="btn btn-primary" type="submit" disabled={submitting}>
        {submitting ? "Creating..." : "Create Event"}
      </button>
    </form>
  );
}
