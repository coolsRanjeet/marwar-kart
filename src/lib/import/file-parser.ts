import { normalizeScrapedItem } from "@/lib/import/normalize";
import type { ScrapedProduct } from "@/lib/import/types";

export const MAX_IMPORT_ROWS = 500;

export interface FileParseResult {
  items: ScrapedProduct[];
  skipped: number;
  error?: string;
}

/** Minimal RFC 4180 CSV parser: quoted fields, escaped quotes, embedded newlines. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const firstLine = src.split("\n", 1)[0] ?? "";
  const delimiter = [",", ";", "\t"].reduce((best, d) =>
    firstLine.split(d).length > firstLine.split(best).length ? d : best,
  );

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i += 1;
      row.push(field);
      field = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

function recordsFromJson(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (typeof data === "object" && data !== null) {
    const bag = data as Record<string, unknown>;
    for (const key of ["products", "items", "data", "results", "listings"]) {
      if (Array.isArray(bag[key])) return bag[key] as unknown[];
    }
    return [data];
  }
  return [];
}

export function parseImportFile(text: string, filename: string): FileParseResult {
  let records: unknown[];
  const isJson = /\.json$/i.test(filename) || /^\s*[[{]/.test(text);

  if (isJson) {
    try {
      records = recordsFromJson(JSON.parse(text));
    } catch {
      return { items: [], skipped: 0, error: "That file isn't valid JSON." };
    }
  } else {
    const rows = parseCsv(text);
    if (rows.length < 2) return { items: [], skipped: 0, error: "The CSV needs a header row and at least one product." };
    const [header, ...body] = rows;
    records = body.map((cells) => Object.fromEntries(header.map((h, i) => [h.trim(), cells[i] ?? ""])));
  }

  if (records.length > MAX_IMPORT_ROWS) {
    return { items: [], skipped: 0, error: `Too many rows (max ${MAX_IMPORT_ROWS} per file).` };
  }

  const items: ScrapedProduct[] = [];
  let skipped = 0;
  for (const record of records) {
    const item = normalizeScrapedItem(record);
    if (item) items.push(item);
    else skipped += 1;
  }
  if (items.length === 0) return { items, skipped, error: "No products with a title were found in that file." };
  return { items, skipped };
}
