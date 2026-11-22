"use client";

import { useEffect, useState } from "react";
import { getEvents } from "@/services/eventService";
import type { Event } from "@/types/event";
import EventCard from "./EventCard";
import EventFilters, { type Filters } from "./EventFilters";
import SearchBar from "./SearchBar";
import Pagination from "./Pagination";
import Loading from "./Loading";
import ErrorMessage from "./ErrorMessage";

const PAGE_SIZE = 6;
const DEFAULT_FILTERS: Filters = {
  category: "",
  isPublished: "",
  sortBy: "eventDate",
  order: "asc",
};

export default function EventsExplorer() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [locationInput, setLocationInput] = useState("");
  const [location, setLocation] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<Event[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Title search is done on the frontend (the API has no search endpoint).
  const searching = search.trim().length > 0;

  // Debounce the location text box so we don't call the API on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => {
      setLocation(locationInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [locationInput]);

  // Page only matters for the API call when we are NOT searching.
  const apiPage = searching ? 0 : page;

  // Fetch from the API whenever a server-side option changes.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    // While searching, fetch a large batch and filter/paginate it locally.
    const query = searching
      ? { ...filters, location, page: 1, limit: 100 }
      : { ...filters, location, page, limit: PAGE_SIZE };

    getEvents(query, controller.signal)
      .then((data) => {
        setItems(data.items);
        setTotal(data.total);
        setTotalPages(data.totalPages);
        setLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Unknown error");
        setLoading(false);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, location, searching, apiPage]);

  const term = search.trim().toLowerCase();
  const matched = searching
    ? items.filter((e) => e.title.toLowerCase().includes(term))
    : items;
  const visible = searching
    ? matched.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : matched;
  const shownTotal = searching ? matched.length : total;
  const shownPages = searching
    ? Math.max(1, Math.ceil(matched.length / PAGE_SIZE))
    : totalPages;

  function handleFilterChange<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((f) => ({ ...f, [key]: value }));
    setPage(1);
  }

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleReset() {
    setFilters(DEFAULT_FILTERS);
    setLocationInput("");
    setLocation("");
    setSearch("");
    setPage(1);
  }

  return (
    <div>
      <SearchBar value={search} onChange={handleSearch} />
      <EventFilters
        filters={filters}
        locationInput={locationInput}
        onFilterChange={handleFilterChange}
        onLocationChange={setLocationInput}
        onReset={handleReset}
      />

      {loading && <Loading label="Loading events..." />}
      {!loading && error && <ErrorMessage message={error} />}

      {!loading && !error && visible.length === 0 && (
        <div className="state">
          <p>No events found. Check back later!</p>
        </div>
      )}

      {!loading && !error && visible.length > 0 && (
        <>
          <p className="muted result-count">
            {shownTotal} event{shownTotal === 1 ? "" : "s"} • page {page} of {shownPages}
          </p>
          <div className="grid">
            {visible.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
          <Pagination page={page} totalPages={shownPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
