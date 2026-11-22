"use client";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: Props) {
  return (
    <input
      type="search"
      className="input"
      placeholder="🔍 Search events by title..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Search events by title"
    />
  );
}
