"use client";

import { Link2, Loader2 } from "lucide-react";
import { useState } from "react";
import { adminFetch } from "@/lib/db/http";
import type { StagedProduct } from "@/types";

interface Props {
  onDrafts: (drafts: StagedProduct[]) => void;
  onError: (error: unknown) => void;
}

interface ImportResponse {
  provider: "scrapingbee" | "apify" | "direct";
  results: ({ url: string; ok: true; draft: StagedProduct } | { url: string; ok: false; error: string })[];
}

const PROVIDER_LABEL: Record<ImportResponse["provider"], string> = {
  scrapingbee: "ScrapingBee",
  apify: "Apify",
  direct: "direct fetch (no scraper key set)",
};

export function UrlImport({ onDrafts, onError }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failures, setFailures] = useState<{ url: string; error: string }[]>([]);
  const [provider, setProvider] = useState<ImportResponse["provider"] | null>(null);

  const urls = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const run = async () => {
    setBusy(true);
    setFailures([]);
    try {
      const data = await adminFetch<ImportResponse>("/api/admin/import-meesho", { method: "POST", body: { urls } });
      setProvider(data.provider);
      const drafts: StagedProduct[] = [];
      const failed: { url: string; error: string }[] = [];
      for (const r of data.results) {
        if (r.ok) drafts.push(r.draft);
        else failed.push({ url: r.url, error: r.error });
      }
      setFailures(failed);
      if (drafts.length > 0) {
        onDrafts(drafts);
        setText(failed.map((f) => f.url).join("\n"));
      }
    } catch (error) {
      onError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <label htmlFor="import-urls" className="label">
        Meesho product URLs <span className="font-normal text-ink-400">(one per line, up to 10)</span>
      </label>
      <textarea
        id="import-urls"
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={"https://www.meesho.com/product-name/p/3k9x2a\nhttps://www.meesho.com/another-product/p/4b7m1q"}
        className="field font-mono text-sm md:text-sm"
        spellCheck={false}
      />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={run} disabled={busy || urls.length === 0 || urls.length > 10} className="btn-primary">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
          {busy ? "Fetching..." : `Fetch ${urls.length || ""} product${urls.length === 1 ? "" : "s"}`}
        </button>
        {provider && <span className="text-xs text-ink-500">Fetched via {PROVIDER_LABEL[provider]}</span>}
      </div>
      {failures.length > 0 && (
        <ul className="space-y-1 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
          {failures.map((f) => (
            <li key={f.url}>
              <span className="break-all font-mono text-xs">{f.url}</span>
              <br />
              {f.error}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
