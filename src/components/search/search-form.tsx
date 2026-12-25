// A search box. It's a plain HTML form: submitting it goes to /search?q=...
// so it works even before any JavaScript has loaded.
// It looks the same everywhere: a magnifying glass on the left, press Enter to search.
import Form from "next/form";

export function SearchForm({ inTopBar = false }: { inTopBar?: boolean }) {
  // Home's box switches pages without a full reload, so the title and search box can animate to the top bar.
  // The top bar's box keeps the reload: it closes the phone keyboard, which would cover the results.
  const FormTag = inTopBar ? "form" : Form;

  return (
    <FormTag
      action="/search"
      role="search"
      className="flex h-12 w-full items-center gap-3 rounded-full bg-raised px-4 text-ink-soft focus-within:ring-2 focus-within:ring-ink hover:bg-raised-hover"
    >
      <button type="submit" aria-label="Search" className="shrink-0 rounded-full hover:text-ink">
        <SearchIcon />
      </button>
      <input
        // outline-none!: the white ring around the whole bar shows focus instead of the site's pink one.
        type="search"
        name="q"
        autoComplete="off" // hide the browser's own list of past searches
        placeholder="What do you want to rate?"
        aria-label="Search albums or artists"
        maxLength={100}
        className="min-w-0 flex-1 rounded-full bg-transparent py-2 font-bold text-ink outline-none! placeholder:text-ink-soft"
      />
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
