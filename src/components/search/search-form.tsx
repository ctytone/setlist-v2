// A search box. It's a plain HTML form: submitting it goes to /search?q=...
// so it works even before any JavaScript has loaded.
export function SearchForm({ defaultValue = "", autoFocus = false }: { defaultValue?: string; autoFocus?: boolean }) {
  return (
    <form action="/search" method="get" role="search" className="flex w-full gap-2">
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        autoFocus={autoFocus}
        placeholder="Search albums or artists"
        aria-label="Search albums or artists"
        maxLength={100}
        className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:border-foreground dark:border-zinc-700"
      />
      <button type="submit" className="rounded-md bg-foreground px-4 py-2 font-medium text-background">
        Search
      </button>
    </form>
  );
}
