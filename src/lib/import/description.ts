import type { ProductSpec } from "@/types";

export interface ParsedDescription {
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  sizes: string[];
  colors: string[];
}

const SPEC_LINE = /^([A-Za-z][A-Za-z0-9 /&().'-]{1,40}?)\s*:\s*(.+)$/;

function splitList(value: string): string[] {
  return value
    .split(/[,/|]|\band\b/i)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Meesho descriptions are newline-separated attributes, e.g.
 * "Material: Cotton\nColor: Red\nSize: S, M, L\nSoft and breathable".
 * "Key: Value" lines become specs; short plain lines become highlights; the rest is prose.
 */
export function parseDescription(raw: string): ParsedDescription {
  const lines = raw
    .replace(/\r/g, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(p|li|ul|div)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const specs: ProductSpec[] = [];
  const highlights: string[] = [];
  const prose: string[] = [];
  let sizes: string[] = [];
  let colors: string[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    const m = SPEC_LINE.exec(line);
    if (m && !m[2].startsWith("//")) {
      const label = m[1].trim();
      const value = m[2].trim();
      const key = label.toLowerCase();
      if (/^(product )?name$/.test(key) || value.length > 200) continue;
      if (/^sizes?$/.test(key)) {
        sizes = splitList(value);
      } else if (/^colou?rs?$/.test(key)) {
        colors = splitList(value);
      }
      if (!seen.has(key)) {
        seen.add(key);
        specs.push({ label, value });
      }
      continue;
    }
    if (/^https?:\/\//i.test(line)) continue;
    const bullet = line.replace(/^[-•*·]+\s*/, "");
    if (bullet.length <= 120) highlights.push(bullet);
    else prose.push(bullet);
  }

  const description = (prose.length > 0 ? prose : highlights.slice(0, 3)).join(" ").slice(0, 600);
  return { description, highlights: highlights.slice(0, 8), specs: specs.slice(0, 12), sizes, colors };
}

/** "Label: value" per line, for the admin text areas. */
export function specsToText(specs: ProductSpec[]): string {
  return specs.map((s) => `${s.label}: ${s.value}`).join("\n");
}

export function textToSpecs(text: string): ProductSpec[] {
  return text
    .split("\n")
    .map((l) => SPEC_LINE.exec(l.trim()))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => ({ label: m[1].trim(), value: m[2].trim() }));
}

export function textToLines(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}
