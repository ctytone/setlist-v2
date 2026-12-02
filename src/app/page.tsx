// The homepage ("/"). For now: a welcome line and a big search box.
// The activity feed replaces this in phase 4.
import { SearchForm } from "@/components/search/search-form";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-10 p-6">
      <div className="flex flex-col gap-4">
        <h1 className="font-display text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl">
          Every album you&apos;ve heard, in one place.
        </h1>
        <p className="max-w-prose text-lg text-ink-soft">
          Rate albums and songs, keep track of what you&apos;ve listened to, and see what your friends are playing.
        </p>
      </div>
      <SearchForm />
    </main>
  );
}
