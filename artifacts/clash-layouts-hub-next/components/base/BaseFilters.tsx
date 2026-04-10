"use client";

import { useTranslation } from "@/contexts/LanguageContext";

interface BaseFiltersProps {
  filters: { base_type: string; difficulty: string; sort: string };
  onFilterChange: (key: string, value: string) => void;
}

const BASE_TYPES = ["", "War", "Farming", "Hybrid", "Trophy", "Anti 3 Star", "Anti Air", "Legend League", "Progress"];
const DIFFICULTIES = ["", "Easy", "Medium", "Hard"];
const SORTS = [
  { value: "latest", label: "Latest" },
  { value: "most_viewed", label: "Most Viewed" },
  { value: "top_rated", label: "Top Rated" },
  { value: "most_copied", label: "Most Copied" },
];

const selectCls = "px-3 py-2 text-sm border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer";

export function BaseFilters({ filters, onFilterChange }: BaseFiltersProps) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap gap-3 items-center">
      <select value={filters.base_type} onChange={e => onFilterChange("base_type", e.target.value)} className={selectCls}>
        <option value="">All Types</option>
        {BASE_TYPES.filter(Boolean).map(type => <option key={type} value={type}>{type}</option>)}
      </select>
      <select value={filters.difficulty} onChange={e => onFilterChange("difficulty", e.target.value)} className={selectCls}>
        <option value="">Any Difficulty</option>
        {DIFFICULTIES.filter(Boolean).map(d => <option key={d} value={d}>{d}</option>)}
      </select>
      <select value={filters.sort} onChange={e => onFilterChange("sort", e.target.value)} className={selectCls}>
        {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
      {(filters.base_type || filters.difficulty) && (
        <button onClick={() => { onFilterChange("base_type", ""); onFilterChange("difficulty", ""); }}
          className="text-xs text-muted-foreground hover:text-primary underline transition-colors">
          Clear filters
        </button>
      )}
    </div>
  );
}
