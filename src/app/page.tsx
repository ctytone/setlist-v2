// The homepage ("/"). For now: a welcome line and a big search box.
// The activity feed replaces this in phase 4.
import { SearchForm } from "@/components/search/search-form";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-semibold tracking-tight">Setlist</h1>
        <p className="text-zinc-500">Your music diary. Find an album to get started.</p>
      </div>
      <SearchForm />
    </main>
  );
}
