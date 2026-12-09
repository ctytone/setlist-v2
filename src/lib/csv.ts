// Turns rows into CSV text that Excel, Numbers and Google Sheets open correctly.

/** [["a", 1], ["b,c", null]] → 'a,1\r\n"b,c",\r\n' */
export function toCsv(rows: (string | number | null)[][]): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

function csvCell(value: string | number | null): string {
  if (value === null) return "";
  const text = String(value);
  // Commas, quotes and line breaks need quoting; quotes inside are doubled.
  // A leading = + - @ would make spreadsheets run it as a formula, so prefix a '.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}
