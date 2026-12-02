// The homepage ("/"). For now it's a placeholder so we can confirm the
// app builds and deploys. Real content arrives in later phases.
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Setlist</h1>
      <p className="text-zinc-500">Your music diary. Coming soon.</p>
    </main>
  );
}
