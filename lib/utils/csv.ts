export function toCsv<T extends object>(
  rows: T[],
  columns: (keyof T)[],
): string {
  const escape = (value: unknown) => {
    const s = String(value ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = columns.join(",");
  const body = rows
    .map((row) => columns.map((c) => escape(row[c])).join(","))
    .join("\n");
  return `${header}\n${body}`;
}

export function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/** Minimal CSV parse — sufficient for the flat, unquoted-by-default export shape above. */
export function parseCsv(text: string): {
  headers: string[];
  rows: string[][];
} {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length === 0) return { headers: [], rows: [] };
  const parseLine = (line: string) =>
    line.split(",").map((cell) => cell.replace(/^"|"$/g, ""));
  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).filter(Boolean).map(parseLine);
  return { headers, rows };
}
