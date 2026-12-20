// A search box. It's a plain HTML form: submitting it goes to /search?q=...
// so it works even before any JavaScript has loaded.
// `compact` is the pill in the top bar: a magnifying glass on the left and no
// button (press Enter to search).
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
      className={`flex w-full items-center rounded-full ${
        compact ? "h-12 gap-3 bg-raised px-4 text-ink-soft focus-within:ring-2 focus-within:ring-ink hover:bg-raised-hover" : "neu-inset gap-2 p-1.5"
      }`}
    >
      {compact && (
        <button type="submit" aria-label="Search" className="shrink-0 rounded-full hover:text-ink">
          <SearchIcon />
        </button>
      )}
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        autoComplete="off" // hide the browser's own list of past searches
        placeholder={compact ? "What do you want to rate?" : "Search albums or artists"}
        aria-label="Search albums or artists"
        maxLength={100}
        className={`min-w-0 flex-1 rounded-full bg-transparent outline-none placeholder:text-ink-soft ${compact ? "py-2 text-[15px] text-ink" : "px-4 py-2"}`}
      />
      {!compact && (
        <button type="submit" className="neu-key-brand rounded-full px-5 py-2 font-semibold">
          Search
        </button>
      )}
    </form>
  );
}

function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}
