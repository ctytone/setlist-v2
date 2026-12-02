// A search box. It's a plain HTML form: submitting it goes to /search?q=...
// so it works even before any JavaScript has loaded.
// Looks like a slot pressed into the surface with a key sitting inside it.
export function SearchForm({ defaultValue = "", autoFocus = false }: { defaultValue?: string; autoFocus?: boolean }) {
  return (
    <form action="/search" method="get" role="search" className="neu-inset flex w-full items-center gap-2 rounded-full p-1.5">
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        placeholder="Search albums or artists"
        aria-label="Search albums or artists"
        maxLength={100}
        className="min-w-0 flex-1 rounded-full bg-transparent px-4 py-2 outline-none placeholder:text-ink-soft"
      />
      <button type="submit" className="neu-key-brand rounded-full px-5 py-2 font-semibold">
        Search
      </button>
    </form>
  );
}
