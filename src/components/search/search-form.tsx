// A search box. It's a plain HTML form: submitting it goes to /search?q=...
// so it works even before any JavaScript has loaded.
// `compact` is the pill in the top bar: a magnifying glass on the left and no
// button (press Enter to search).
import Form from "next/form";

export function SearchForm({ compact = false }: { compact?: boolean }) {
  // Home's box switches pages without a full reload, so the title can animate to the top bar.
  // The top bar's box keeps the reload: it closes the phone keyboard, which would cover the results.
  const FormTag = compact ? "form" : Form;

  return (
    <FormTag
      action="/search"
      role="search"
      className={`flex w-full items-center rounded-full focus-within:ring-2 focus-within:ring-ink ${
        compact ? "h-12 gap-3 bg-raised px-4 text-ink-soft hover:bg-raised-hover" : "neu-inset gap-2 p-1.5"
      }`}
    >
      {compact && (
        <button type="submit" aria-label="Search" className="shrink-0 rounded-full hover:text-ink">
          <SearchIcon />
        </button>
      )}
      <input
        // outline-none!: the white ring around the whole bar shows focus instead of the site's pink one.
        type="search"
        name="q"
        autoComplete="off" // hide the browser's own list of past searches
        placeholder={compact ? "What do you want to rate?" : "Search albums or artists"}
        aria-label="Search albums or artists"
        maxLength={100}
        className={`min-w-0 flex-1 rounded-full bg-transparent font-bold outline-none! placeholder:text-ink-soft ${compact ? "py-2 text-ink" : "px-4 py-2"}`}
      />
      {!compact && (
        <button type="submit" className="neu-key-brand rounded-full px-5 py-2 font-semibold">
          Search
        </button>
      )}
    </FormTag>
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
