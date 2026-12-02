// The "── or ──" line between the Google button and the email form.
// The lines are thin grooves pressed into the surface.
export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-ink-soft">
      <span className="neu-inset h-1 flex-1 rounded-full" />
      or
      <span className="neu-inset h-1 flex-1 rounded-full" />
    </div>
  );
}
