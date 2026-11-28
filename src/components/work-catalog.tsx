"use client";

import { List, Search, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { projectCategories, type ProjectCategory } from "@/content/projects";

type CategoryFilter = ProjectCategory | "all";
type CatalogView = "grid" | "list";
type CatalogState = { category: CategoryFilter; query: string; view: CatalogView };
type CatalogEntry = {
  slug: string;
  categories: readonly ProjectCategory[];
  searchText: string;
  card: ReactNode;
};

const filters = ["all", ...Object.keys(projectCategories) as ProjectCategory[]] as const;
const viewOptions = [
  { value: "grid", label: "Grid view" },
  { value: "list", label: "List view" },
] as const;

function readCategory(value: string | null): CategoryFilter {
  if (value === "others") return "networking";
  return value && Object.hasOwn(projectCategories, value) ? value as ProjectCategory : "all";
}

export function WorkCatalog({ entries, initialCategory, initialQuery, initialView }: {
  entries: readonly CatalogEntry[];
  initialCategory: string | null;
  initialQuery: string;
  initialView: CatalogView;
}) {
  const [state, setState] = useState<CatalogState>({
    category: readCategory(initialCategory),
    query: initialQuery,
    view: initialView,
  });
  const { category, query, view } = state;

  useEffect(() => {
    function syncFromHistory() {
      const { searchParams } = new URL(window.location.href);
      setState({
        category: readCategory(searchParams.get("category")),
        query: searchParams.get("q") ?? "",
        view: searchParams.get("view") === "list" ? "list" : "grid",
      });
    }

    window.addEventListener("popstate", syncFromHistory);
    return () => window.removeEventListener("popstate", syncFromHistory);
  }, []);

  function updateCatalog(next: Partial<CatalogState>, historyMode: "push" | "replace" = "push") {
    const updated = { ...state, ...next };
    setState(updated);

    const url = new URL(window.location.href);
    const values = {
      category: updated.category === "all" ? "" : updated.category,
      q: updated.query.trim(),
      view: updated.view === "grid" ? "" : updated.view,
    };
    for (const [key, value] of Object.entries(values)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (url.href === window.location.href) return;
    if (historyMode === "replace") window.history.replaceState(null, "", url);
    else window.history.pushState(null, "", url);
  }

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const searchMatches = entries.filter(({ searchText }) => terms.every((term) => searchText.includes(term)));
  const results = category === "all" ? searchMatches : searchMatches.filter((entry) => entry.categories.includes(category));

  return (
    <>
      <div className="work-toolbar">
        <div className="work-search-row">
          <label className="work-search" htmlFor="work-search">
            <Search size={21} aria-hidden="true" />
            <span className="sr-only">Find a project or technology</span>
            <input id="work-search" type="search" placeholder="Find a project or technology…"
              value={query} onChange={(event) => updateCatalog({ query: event.target.value }, "replace")} />
          </label>
          <div className="work-view-switch" role="group" aria-label="Project layout">
            {viewOptions.map(({ value, label }) => (
              <button key={value} type="button" aria-label={label} aria-pressed={view === value}
                onClick={() => updateCatalog({ view: value })}>
                {value === "grid" ? <span className="work-grid-icon" aria-hidden="true"><i /><i /><i /><i /></span> : <List size={20} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>
        <div className="work-filters" role="group" aria-label="Project categories">
          {filters.map((filter) => {
            const count = filter === "all" ? searchMatches.length
              : searchMatches.filter((entry) => entry.categories.includes(filter)).length;
            return (
              <button key={filter} type="button" aria-pressed={category === filter}
                onClick={() => updateCatalog({ category: filter })}>
                {filter === "all" ? "All" : projectCategories[filter]} <span>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="work-results-count" role="status">Showing {results.length} of {entries.length} projects</p>
      {results.length ? (
        <ul className={`work-results work-results-${view}`}>
          {results.map(({ slug, card }) => <li key={slug}>{card}</li>)}
        </ul>
      ) : (
        <div className="work-empty">
          <p>No projects match your search or category.</p>
          <button className="button secondary" type="button" onClick={() => updateCatalog({ query: "", category: "all" })}>
            <X size={16} aria-hidden="true" /> Reset filters
          </button>
        </div>
      )}
    </>
  );
}
