"use client";

import { Check, Copy, ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { SafeImage } from "@/components/SafeImage";
import { formatINR } from "@/lib/format";
import { calculatePricing } from "@/lib/pricing";
import type { AdminProduct, MarginType } from "@/types";

interface Props {
  products: AdminProduct[];
  onAdd: () => void;
  onEdit: (p: AdminProduct) => void;
  onToggleStock: (p: AdminProduct, inStock: boolean) => void;
  onQuickPricing: (p: AdminProduct, marginType: MarginType, marginValue: number) => Promise<void>;
  onDuplicate: (p: AdminProduct) => void;
  onDelete: (p: AdminProduct) => void;
  /** Offered in the empty state when a durable store is connected. */
  onSeed?: () => void;
}

function QuickPricing({
  product,
  onSave,
  onCancel,
}: {
  product: AdminProduct;
  onSave: (marginType: MarginType, marginValue: number) => Promise<void>;
  onCancel: () => void;
}) {
  const [marginType, setMarginType] = useState<MarginType>(product.marginType);
  const [marginValue, setMarginValue] = useState(String(product.marginValue));
  const [error, setError] = useState("");
  // While the price box is focused we show what was typed, not the recomputed price.
  const [priceDraft, setPriceDraft] = useState<string | null>(null);

  const value = Number(marginValue);
  const valid = marginValue.trim() !== "" && Number.isFinite(value) && value >= 0;
  const result = calculatePricing({ meeshoCost: product.meeshoCost, marginType, marginValue: valid ? value : 0 });

  const save = async () => {
    if (!valid) return setError("Enter a valid margin");
    try {
      await onSave(marginType, value);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save");
    }
  };

  /** Typing a price switches to a fixed margin so the exact price is kept. */
  const setPrice = (raw: string) => {
    const price = Number(raw);
    if (!Number.isFinite(price)) return;
    setMarginType("fixed");
    setMarginValue(String(Math.max(0, Math.round(price) - product.meeshoCost)));
  };

  return (
    <div className="space-y-2 rounded-lg border border-brand-200 bg-brand-50 p-2 text-xs">
      <div className="flex items-center gap-1">
        <select aria-label="Margin type" value={marginType} onChange={(e) => { setPriceDraft(null); setMarginType(e.target.value as MarginType); }} className="field w-16 px-1 py-1 text-xs md:text-xs">
          <option value="fixed">₹</option>
          <option value="percentage">%</option>
        </select>
        <input aria-label="Margin value" type="number" min={0} value={marginValue} onChange={(e) => { setPriceDraft(null); setMarginValue(e.target.value); }} className="field w-20 py-1 text-xs md:text-xs" />
      </div>
      <label className="flex items-center gap-1">
        Price ₹
        <input aria-label="Selling price" type="number" min={product.meeshoCost} value={priceDraft ?? String(result.sellingPrice)} onChange={(e) => { setPriceDraft(e.target.value); setPrice(e.target.value); }} onBlur={() => setPriceDraft(null)} className="field w-20 py-1 text-xs md:text-xs" />
      </label>
      <p className={result.profitPerUnit > 0 ? "text-green-800" : "text-red-700"}>Profit {formatINR(result.profitPerUnit)}/unit</p>
      {error && <p className="text-red-700" role="alert">{error}</p>}
      <div className="flex gap-1">
        <button type="button" onClick={save} className="btn-primary btn-sm" aria-label="Save pricing"><Check className="h-3.5 w-3.5" /></button>
        <button type="button" onClick={onCancel} className="btn-outline btn-sm" aria-label="Cancel"><X className="h-3.5 w-3.5" /></button>
      </div>
    </div>
  );
}

export function ProductsTable({ products, onAdd, onEdit, onToggleStock, onQuickPricing, onDuplicate, onDelete, onSeed }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <section aria-label="Product manager">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-bold">Products ({products.length})</h2>
        <button type="button" onClick={onAdd} className="btn-primary">
          <Plus className="h-4 w-4" /> Add product
        </button>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-ink-900/10 bg-sand-100 text-xs uppercase tracking-wide text-ink-500">
            <tr>
              <th className="px-3 py-2">Product</th>
              <th className="px-3 py-2">Cost</th>
              <th className="px-3 py-2">Price / margin</th>
              <th className="px-3 py-2">Profit</th>
              <th className="px-3 py-2">Stock</th>
              <th className="px-3 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-900/10">
            {products.map((p) => (
              <tr key={p.id} className="align-top">
                <td className="px-3 py-3">
                  <div className="flex items-center gap-3">
                    <SafeImage src={p.images[0] ?? ""} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <p className="line-clamp-2 max-w-56 font-medium">{p.title}</p>
                      <p className="text-xs text-ink-400">{p.category}{p.isTrending ? " · Trending" : ""}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 tabular-nums">{formatINR(p.meeshoCost)}</td>
                <td className="px-3 py-3">
                  {editingId === p.id ? (
                    <QuickPricing
                      product={p}
                      onCancel={() => setEditingId(null)}
                      onSave={async (type, value) => {
                        await onQuickPricing(p, type, value);
                        setEditingId(null);
                      }}
                    />
                  ) : (
                    <button type="button" onClick={() => setEditingId(p.id)} className="group text-left" aria-label={`Quick edit pricing for ${p.title}`}>
                      <span className="block font-semibold tabular-nums">{formatINR(p.sellingPrice)}</span>
                      <span className="flex items-center gap-1 text-xs text-ink-500">
                        {p.marginType === "fixed" ? `+${formatINR(p.marginValue)}` : `+${p.marginValue}%`}
                        <Pencil className="h-3 w-3 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />
                      </span>
                    </button>
                  )}
                </td>
                <td className={`px-3 py-3 font-medium tabular-nums ${p.profitPerUnit > 0 ? "text-green-700" : "text-red-700"}`}>{formatINR(p.profitPerUnit)}</td>
                <td className="px-3 py-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={p.inStock}
                    onClick={() => onToggleStock(p, !p.inStock)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${p.inStock ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                  >
                    {p.inStock ? "In Stock" : "Out of Stock"}
                  </button>
                </td>
                <td className="px-3 py-3">
                  <div className="flex justify-end gap-1">
                    <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-sand-100" aria-label={`Open Meesho page for ${p.title}`} title="Open Meesho page">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button type="button" onClick={() => onEdit(p)} className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-sand-100" aria-label={`Edit ${p.title}`} title="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => onDuplicate(p)} className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-sand-100" aria-label={`Duplicate ${p.title}`} title="Duplicate">
                      <Copy className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => onDelete(p)} className="flex h-9 w-9 items-center justify-center rounded-lg text-red-700 hover:bg-red-50" aria-label={`Delete ${p.title}`} title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-ink-500">
                  <p>No products yet. Add one, import from Meesho, or start with samples.</p>
                  {onSeed && (
                    <button type="button" onClick={onSeed} className="btn-outline btn-sm mt-3">
                      Load sample products
                    </button>
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
