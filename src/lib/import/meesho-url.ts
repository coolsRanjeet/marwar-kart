export interface ParsedMeeshoUrl {
  /** Canonical https URL without query string or fragment. */
  sourceUrl: string;
  meeshoProductId: string | null;
}

/**
 * Accepts only meesho.com links. This is also the SSRF guard for the server-side
 * fetcher: nothing outside meesho.com is ever requested.
 */
export function parseMeeshoUrl(raw: string): ParsedMeeshoUrl | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (host !== "meesho.com" && !host.endsWith(".meesho.com")) return null;

  url.protocol = "https:";
  url.username = "";
  url.password = "";
  url.port = "";
  url.search = "";
  url.hash = "";

  const match = url.pathname.match(/\/p\/([A-Za-z0-9_-]{2,40})\/?$/);
  return { sourceUrl: url.toString(), meeshoProductId: match?.[1] ?? null };
}

/** Stable key for comparing two source URLs. */
export function sourceUrlKey(raw: string): string {
  return (parseMeeshoUrl(raw)?.sourceUrl ?? raw.trim()).toLowerCase().replace(/\/$/, "");
}
