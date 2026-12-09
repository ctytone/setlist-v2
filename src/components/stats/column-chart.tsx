// A simple column chart, drawn with plain HTML and CSS (no chart library and
// no JavaScript in the browser). One series, so no legend: the heading above
// it says what's plotted.
//   - Columns are at most 24px wide with rounded tops, growing from one baseline.
//   - Only the tallest column gets a number on top; the rest show theirs on
//     hover or keyboard focus, and every number is in the table underneath.

export type Column = {
  label: string; // under the column, e.g. "Mar" or "2½"
  value: number;
  description: string; // the full sentence for the tooltip and screen readers, e.g. "12 songs heard in March 2026"
};

export function ColumnChart({ columns, title }: { columns: Column[]; title: string }) {
  const max = Math.max(...columns.map((c) => c.value), 1);
  const peak = columns.findIndex((c) => c.value === max && c.value > 0);

  return (
    <figure className="flex flex-col gap-3">
      {/* aria-hidden: screen readers get the table below instead of the drawing. */}
      <div aria-hidden="true" className="flex h-44 items-end gap-0.5 border-b border-chart-grid pt-6">
        {columns.map((column, index) => (
          <div key={column.label + index} className="group relative flex h-full flex-1 flex-col items-center justify-end">
            {/* Tooltip: shown while the column is hovered. */}
            <span className="pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-lg bg-ink px-2 py-1 text-xs whitespace-nowrap text-surface group-hover:block">
              <strong className="font-semibold">{column.value}</strong> · {column.description}
            </span>
            <div
              className="relative w-full max-w-6 rounded-t-[4px] bg-chart transition-opacity group-hover:opacity-80"
              style={{ height: `${(column.value / max) * 100}%`, minHeight: column.value > 0 ? 2 : 0 }}
            >
              {/* Sits above the column without taking any of its height. */}
              {index === peak && (
                <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-xs font-semibold text-ink tabular-nums">
                  {column.value}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="flex gap-0.5">
        {columns.map((column, index) => (
          <span key={column.label + index} className="flex-1 text-center text-[11px] text-ink-soft tabular-nums">
            {column.label}
          </span>
        ))}
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-xs text-ink-soft">Show as a table</summary>
        <table className="mt-2 w-full text-left text-sm">
          <caption className="sr-only">{title}</caption>
          <tbody>
            {columns.map((column, index) => (
              <tr key={column.label + index} className="border-t border-chart-grid">
                <td className="py-1 pr-4 text-ink-soft">{column.description}</td>
                <td className="py-1 text-right font-semibold tabular-nums">{column.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
