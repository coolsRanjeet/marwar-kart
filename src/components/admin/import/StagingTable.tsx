"use client";

import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";
import { useState } from "react";
import { PricingFields } from "@/components/admin/PricingFields";
import { SafeImage } from "@/components/SafeImage";
import { CATEGORIES } from "@/lib/constants";
import { priceFromRule } from "@/lib/import/staging";
import type { Category, StagedProduct, StoreSettings } from "@/types";

interface Props {
  items: StagedProduct[];
  settings: StoreSettings;
  onChange: (items: StagedProduct[]) => void;
  onPublish: (items: StagedProduct[]) => Promise<void>;
}

function blocker(d: StagedProduct): string | null {
  if (d.title.trim().length < 3) return "Title is too short";
  if (d.meeshoCost < 1) return "Enter the supplier price";
  if (d.images.length === 0 && !d.duplicateOfId) return "Keep at least one image";
  return null;
}

export function StagingTable({ items, settings, onChange, onPublish }: Props) {
  const [busy, setBusy] = useState<string | "all" | null>(null);

  const update = (id: string, patch: Partial<StagedProduct>) =>
    onChange(items.map((d) => (d.stagingId === id ? { ...d, ...patch } : d)));

  const publish = async (list: StagedProduct[], key: string | "all") => {
    setBusy(key);
    try {
      await onPublish(list);
    } finally {
      setBusy(null);
    }
  };

  const publishable = items.filter((d) => blocker(d) === null);

  return (
    <section aria-label="Review queue">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Review queue ({items.length})</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => onChange([])} disabled={items.length === 0} className="btn-outline btn-sm">
            Clear all
          </button>
          <button
            type="button"
            onClick={() => publish(publishable, "all")}
            disabled={publishable.length === 0 || busy !== null}
            className="btn-primary btn-sm"
          >
            {busy === "all" && <Loader2 className="h-4 w-4 animate-spin" />} Publish All ({publishable.length})
          </button>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[960px] text-left text-sm">
          <thead className="border-b border-ink-900/10 bg-sand-100 text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-3 py-2">Product</th>
              <th className="px-3 py-2">Images</th>
              <th className="px-3 py-2">Supplier cost</th>
              <th className="px-3 py-2">Price / margin</th>
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-900/10">
            {items.map((d) => {
              const blockedBy = blocker(d);
              return (
                <tr key={d.stagingId} className="align-top">
                  <td className="w-72 px-3 py-3">
                    <input aria-label="Title" value={d.title} onChange={(e) => update(d.stagingId, { title: e.target.value })} className="field py-1.5 text-sm md:text-sm" />
                    <select
                      aria-label="Category"
                      value={d.category}
                      onChange={(e) => update(d.stagingId, { category: e.target.value as Category })}
                      className="field mt-2 py-1.5 text-sm md:text-sm"
                    >
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <div className="mt-2 space-y-1 text-xs">
                      {d.duplicateOfId ? (
                        <p className="font-medium text-amber-700">Already in your catalogue. Publishing updates price and stock only.</p>
                      ) : (
                        <p className="font-medium text-green-700">New product</p>
                      )}
                      {d.rating !== null && <p className="text-ink-500">Rating {d.rating} ★</p>}
                      {d.warnings.map((w) => (
                        <p key={w} className="flex gap-1 text-red-700"><AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />{w}</p>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <ul className="flex max-w-56 flex-wrap gap-1.5">
                      {d.images.map((src, i) => (
                        <li key={`${src}-${i}`} className="group relative">
                          <SafeImage src={src} alt={`Image ${i + 1}`} className="h-14 w-14 rounded-lg border border-ink-900/10 object-cover" />
                          <button
                            type="button"
                            onClick={() => update(d.stagingId, { images: d.images.filter((_, idx) => idx !== i) })}
                            className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-ink-900 text-white shadow"
                            aria-label={`Remove image ${i + 1}`}
                            title="Remove (e.g. watermarked)"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </li>
                      ))}
                      {d.images.length === 0 && <li className="text-xs text-ink-400">None</li>}
                    </ul>
                  </td>
                  <td className="px-3 py-3">
                    <label className="flex items-center gap-1 text-xs">
                      ₹
                      <input
                        aria-label="Supplier cost"
                        type="number"
                        min={0}
                        value={d.meeshoCost || ""}
                        onChange={(e) => {
                          const cost = Math.max(0, Math.round(Number(e.target.value) || 0));
                          update(d.stagingId, { meeshoCost: cost, ...priceFromRule(cost, settings, d.meeshoProductId ?? d.title) });
                        }}
                        className="field w-24 py-1 text-xs md:text-xs"
                      />
                    </label>
                    <p className="mt-1 text-[11px] text-ink-400">Changing cost re-applies your markup rule.</p>
                  </td>
                  <td className="px-3 py-3">
                    <PricingFields
                      meeshoCost={d.meeshoCost}
                      marginType={d.marginType}
                      marginValue={d.marginValue}
                      mrp={d.mrp}
                      onChange={(next) => update(d.stagingId, next)}
                    />
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-col items-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => publish([d], d.stagingId)}
                        disabled={blockedBy !== null || busy !== null}
                        title={blockedBy ?? undefined}
                        className="btn-primary btn-sm"
                      >
                        {busy === d.stagingId && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Publish to Store
                      </button>
                      {blockedBy && <p className="text-xs text-red-700">{blockedBy}</p>}
                      <button
                        type="button"
                        onClick={() => onChange(items.filter((x) => x.stagingId !== d.stagingId))}
                        className="btn-outline btn-sm"
                        aria-label={`Remove ${d.title} from queue`}
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-10 text-center text-ink-500">
                  Nothing waiting for review. Import products above and they will appear here before going live.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
