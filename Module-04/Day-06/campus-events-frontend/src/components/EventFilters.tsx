"use client";

export interface Filters {
  category: string;
  isPublished: string;
  sortBy: "eventDate" | "title";
  order: "asc" | "desc";
}

interface Props {
  filters: Filters;
  locationInput: string;
  onFilterChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  onLocationChange: (value: string) => void;
  onReset: () => void;
}

const CATEGORIES = ["technology", "career", "sports", "culture", "arts"];

export default function EventFilters({
  filters,
  locationInput,
  onFilterChange,
  onLocationChange,
  onReset,
}: Props) {
  return (
    <div className="filters">
      <label>
        Category
        <select
          className="input"
          value={filters.category}
          onChange={(e) => onFilterChange("category", e.target.value)}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Location
        <input
          className="input"
          placeholder="e.g. main"
          value={locationInput}
          onChange={(e) => onLocationChange(e.target.value)}
        />
      </label>

      <label>
        Status
        <select
          className="input"
          value={filters.isPublished}
          onChange={(e) => onFilterChange("isPublished", e.target.value)}
        >
          <option value="">All</option>
          <option value="true">Published</option>
          <option value="false">Draft</option>
        </select>
      </label>

      <label>
        Sort by
        <select
          className="input"
          value={filters.sortBy}
          onChange={(e) => onFilterChange("sortBy", e.target.value as Filters["sortBy"])}
        >
          <option value="eventDate">Date</option>
          <option value="title">Title</option>
        </select>
      </label>

      <label>
        Order
        <select
          className="input"
          value={filters.order}
          onChange={(e) => onFilterChange("order", e.target.value as Filters["order"])}
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </label>

      <button type="button" className="btn btn-outline reset" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
