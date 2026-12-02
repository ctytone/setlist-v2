// The "── or ──" line between the Google button and the email form.
export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-zinc-500">
      <span className="h-px flex-1 bg-zinc-300 dark:bg-zinc-700" />
      or
      <span className="h-px flex-1 bg-zinc-300 dark:bg-zinc-700" />
    </div>
  );
}
