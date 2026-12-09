// A search box. It's a plain HTML form: submitting it goes to /search?q=...
// so it works even before any JavaScript has loaded.
// Looks like a slot pressed into the surface with a key sitting inside it.
// `compact` is the small version in the top bar: a magnifying glass instead of
// the "Search" button.
export function SearchForm({
  defaultValue = "",
  autoFocus = false,
  compact = false,
}: {
  defaultValue?: string;
  autoFocus?: boolean;
  compact?: boolean;
}) {
  return (
    <form
      action="/search"
      method="get"
      role="search"
      className={`neu-inset flex w-full items-center rounded-full ${compact ? "gap-1 p-1" : "gap-2 p-1.5"}`}
    >
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        autoComplete="off" // hide the browser's own list of past searches
        placeholder={compact ? "Search" : "Search albums or artists"}
        aria-label="Search albums or artists"
        maxLength={100}
        className={`min-w-0 flex-1 rounded-full bg-transparent outline-none placeholder:text-ink-soft ${compact ? "px-3 py-1 text-sm" : "px-4 py-2"}`}
      />
      {compact ? (
        <button type="submit" aria-label="Search" className="neu-key-brand grid size-8 shrink-0 place-items-center rounded-full">
          <SearchIcon />
        </button>
      ) : (
        <button type="submit" className="neu-key-brand rounded-full px-5 py-2 font-semibold">
          Search
        </button>
      )}
    </form>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}
