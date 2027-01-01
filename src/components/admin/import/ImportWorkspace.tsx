"use client";

import { useEffect, useState } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { FileImport } from "@/components/admin/import/FileImport";
import { StagingTable } from "@/components/admin/import/StagingTable";
import { UrlImport } from "@/components/admin/import/UrlImport";
import { readJSON, writeJSON } from "@/lib/db/local-storage";
import { findDuplicate } from "@/lib/import/staging";
import { sourceUrlKey } from "@/lib/import/meesho-url";
import type { StagedProduct } from "@/types";

const STAGING_KEY = "mk:admin:staging:v1";

function isList(v: unknown): v is StagedProduct[] {
  return Array.isArray(v);
}

type Mode = "urls" | "file";

export function ImportWorkspace() {
  const { repos, products, settings, reloadProducts, fail, ok } = useAdmin();
  const [mode, setMode] = useState<Mode>("urls");
  const [staged, setStaged] = useState<StagedProduct[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setStaged(readJSON<StagedProduct[]>(STAGING_KEY, [], isList));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) writeJSON(STAGING_KEY, staged);
  }, [staged, loaded]);

  /** Adds drafts to the queue; a re-imported product replaces its earlier queue entry. */
  const addDrafts = (drafts: StagedProduct[]) => {
    setStaged((current) => {
      const incomingKeys = new Set(drafts.map((d) => d.meeshoProductId ?? sourceUrlKey(d.sourceUrl)));
      const kept = current.filter((d) => !incomingKeys.has(d.meeshoProductId ?? sourceUrlKey(d.sourceUrl)));
      // Re-check against the catalogue in this browser/store, not just the server's view.
      const annotated = drafts.map((d) => ({ ...d, duplicateOfId: findDuplicate(products, d)?.id ?? null }));
      return [...annotated, ...kept];
    });
    ok(`${drafts.length} product${drafts.length === 1 ? "" : "s"} added to the review queue`);
  };

  const publish = async (list: StagedProduct[]) => {
    if (list.length === 0) return;
    try {
      const result = await repos.products.publish(list);
      const done = new Set(list.map((d) => d.stagingId));
      setStaged((current) => current.filter((d) => !done.has(d.stagingId)));
      await reloadProducts();
      ok(`Published: ${result.created} new, ${result.updated} updated`);
    } catch (error) {
      fail(error);
    }
  };

  return (
    <div className="space-y-6">
      <section className="card p-4 sm:p-5">
        <h2 className="text-xl font-bold">Import from Meesho</h2>
        <p className="mt-1 text-sm text-ink-500">
          Imported products wait in the review queue below. Nothing goes live until you publish it.
        </p>
        <div className="mt-4 flex gap-2" role="tablist" aria-label="Import method">
          {([["urls", "Paste URLs"], ["file", "Upload JSON / CSV"]] as const).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={mode === id} onClick={() => setMode(id)} className={`chip ${mode === id ? "chip-active" : ""}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4">
          {mode === "urls" ? (
            <UrlImport onDrafts={addDrafts} onError={fail} />
          ) : (
            <FileImport settings={settings} products={products} onDrafts={addDrafts} />
          )}
        </div>
      </section>

      <StagingTable items={staged} settings={settings} onChange={setStaged} onPublish={publish} />
    </div>
  );
}
