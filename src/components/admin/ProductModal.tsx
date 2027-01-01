"use client";

import { Loader2, Plus, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SafeImage } from "@/components/SafeImage";
import { CATEGORIES } from "@/lib/constants";
import { productToInput } from "@/lib/db/product-builder";
import { formatINR } from "@/lib/format";
import { specsToText, textToLines, textToSpecs } from "@/lib/import/description";
import { calculatePricing } from "@/lib/pricing";
import { adminProductInputSchema, type AdminProductInput } from "@/lib/validation";
import type { AdminProduct, Category, MarginType } from "@/types";

interface Props {
  /** Null = creating a new product. */
  product: AdminProduct | null;
  onClose: () => void;
  onSave: (input: AdminProductInput) => Promise<void>;
}

interface FormState {
  title: string;
  description: string;
  category: Category | "";
  sourceUrl: string;
  images: string[];
  sizes: string;
  colors: string;
  meeshoCost: string;
  marginType: MarginType;
  marginValue: string;
  mrp: string;
  isTrending: boolean;
  inStock: boolean;
  rating: string;
  highlights: string;
  specs: string;
  soldOut: string;
}

const BLANK: FormState = {
  title: "",
  description: "",
  category: "",
  sourceUrl: "",
  images: [""],
  sizes: "",
  colors: "",
  meeshoCost: "",
  marginType: "fixed",
  marginValue: "",
  mrp: "",
  isTrending: false,
  inStock: true,
  rating: "",
  highlights: "",
  specs: "",
  soldOut: "",
};

const splitList = (value: string) =>
  value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

const toNum = (value: string): number => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

function fromProduct(p: AdminProduct): FormState {
  const input = productToInput(p);
  return {
    title: input.title,
    description: input.description,
    category: input.category,
    sourceUrl: input.sourceUrl,
    images: input.images.length > 0 ? input.images : [""],
    sizes: input.sizes.join(", "),
    colors: input.colors.join(", "),
    meeshoCost: String(input.meeshoCost),
    marginType: input.marginType,
    marginValue: String(input.marginValue),
    mrp: input.mrp === null ? "" : String(input.mrp),
    isTrending: input.isTrending,
    inStock: input.inStock,
    rating: input.rating === null ? "" : String(input.rating),
    highlights: input.highlights.join("\n"),
    specs: specsToText(input.specs),
    soldOut: input.soldOutOptions.join(", "),
  };
}

export function ProductModal({ product, onClose, onSave }: Props) {
  const [form, setForm] = useState<FormState>(() => (product ? fromProduct(product) : BLANK));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const preview = useMemo(
    () =>
      calculatePricing({
        meeshoCost: toNum(form.meeshoCost),
        marginType: form.marginType,
        marginValue: toNum(form.marginValue),
        mrp: form.mrp.trim() === "" ? null : toNum(form.mrp),
      }),
    [form.meeshoCost, form.marginType, form.marginValue, form.mrp],
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError("");

    const candidate = {
      title: form.title,
      description: form.description,
      category: form.category,
      sourceUrl: form.sourceUrl,
      images: form.images.map((i) => i.trim()).filter(Boolean),
      sizes: splitList(form.sizes),
      colors: splitList(form.colors),
      meeshoCost: form.meeshoCost.trim() === "" ? undefined : toNum(form.meeshoCost),
      marginType: form.marginType,
      marginValue: form.marginValue.trim() === "" ? undefined : toNum(form.marginValue),
      mrp: form.mrp.trim() === "" ? null : toNum(form.mrp),
      isTrending: form.isTrending,
      inStock: form.inStock,
      rating: form.rating.trim() === "" ? null : toNum(form.rating),
      highlights: textToLines(form.highlights),
      specs: textToSpecs(form.specs),
      soldOutOptions: splitList(form.soldOut),
      meeshoProductId: product?.meeshoProductId ?? null,
    };

    const parsed = adminProductInputSchema.safeParse(candidate);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      setErrors(next);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await onSave(parsed.data);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save the product.");
      setSaving(false);
    }
  };

  const err = (key: string) =>
    errors[key] ? (
      <p className="mt-1 text-sm text-red-700" role="alert">
        {errors[key]}
      </p>
    ) : null;

  const isMeesho = (() => {
    try {
      return new URL(form.sourceUrl).hostname.endsWith("meesho.com");
    } catch {
      return false;
    }
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={product ? "Edit product" : "Add product"}>
      <form onSubmit={submit} noValidate className="flex max-h-[95vh] w-full max-w-3xl flex-col rounded-t-2xl bg-white sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-ink-900/10 px-5 py-3">
          <h2 className="text-lg font-bold">{product ? "Edit product" : "Quick add product"}</h2>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sand-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto px-5 py-4">
          <section className="rounded-xl border border-amber-300 bg-amber-50 p-3">
            <label htmlFor="pm-source" className="label">
              Meesho product URL <span className="font-normal text-amber-800">(private, never shown to customers)</span>
            </label>
            <input id="pm-source" type="url" inputMode="url" value={form.sourceUrl} onChange={(e) => set("sourceUrl", e.target.value)} placeholder="https://www.meesho.com/..." className={`field ${errors.sourceUrl ? "field-error" : ""}`} />
            {err("sourceUrl")}
            {form.sourceUrl && !isMeesho && !errors.sourceUrl && <p className="mt-1 text-xs text-amber-800">This doesn&apos;t look like a meesho.com link. Double-check it.</p>}
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="pm-title" className="label">Title</label>
              <input id="pm-title" value={form.title} onChange={(e) => set("title", e.target.value)} className={`field ${errors.title ? "field-error" : ""}`} />
              {err("title")}
            </div>
            <div>
              <label htmlFor="pm-category" className="label">Category</label>
              <select id="pm-category" value={form.category} onChange={(e) => set("category", e.target.value as Category | "")} className={`field ${errors.category ? "field-error" : ""}`}>
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {err("category")}
            </div>
            <div className="flex items-end gap-5 pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isTrending} onChange={(e) => set("isTrending", e.target.checked)} className="h-4 w-4 accent-brand-600" /> Trending
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.inStock} onChange={(e) => set("inStock", e.target.checked)} className="h-4 w-4 accent-brand-600" /> In stock
              </label>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="pm-desc" className="label">Description</label>
              <textarea id="pm-desc" rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} className={`field ${errors.description ? "field-error" : ""}`} />
              {err("description")}
            </div>
            <div>
              <label htmlFor="pm-sizes" className="label">Sizes <span className="font-normal text-ink-400">(comma separated)</span></label>
              <input id="pm-sizes" value={form.sizes} onChange={(e) => set("sizes", e.target.value)} placeholder="S, M, L, XL" className="field" />
              {err("sizes")}
            </div>
            <div>
              <label htmlFor="pm-colors" className="label">Colors <span className="font-normal text-ink-400">(comma separated)</span></label>
              <input id="pm-colors" value={form.colors} onChange={(e) => set("colors", e.target.value)} placeholder="Red, Blue" className="field" />
              {err("colors")}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pm-highlights" className="label">Highlights <span className="font-normal text-ink-400">(one per line)</span></label>
              <textarea id="pm-highlights" rows={4} value={form.highlights} onChange={(e) => set("highlights", e.target.value)} className="field" />
              {err("highlights")}
            </div>
            <div>
              <label htmlFor="pm-specs" className="label">Specifications <span className="font-normal text-ink-400">(Label: value, one per line)</span></label>
              <textarea id="pm-specs" rows={4} value={form.specs} onChange={(e) => set("specs", e.target.value)} placeholder="Material: Cotton" className="field" />
              {err("specs")}
            </div>
            <div>
              <label htmlFor="pm-soldout" className="label">Sold-out sizes/colors <span className="font-normal text-ink-400">(comma separated)</span></label>
              <input id="pm-soldout" value={form.soldOut} onChange={(e) => set("soldOut", e.target.value)} placeholder="XXL, Blue" className="field" />
            </div>
            <div>
              <label htmlFor="pm-rating" className="label">Rating <span className="font-normal text-ink-400">(0-5, optional)</span></label>
              <input id="pm-rating" type="number" step="0.1" min={0} max={5} value={form.rating} onChange={(e) => set("rating", e.target.value)} className={`field ${errors.rating ? "field-error" : ""}`} />
              {err("rating")}
            </div>
          </div>

          <section>
            <p className="label">Image URLs</p>
            <ul className="space-y-2">
              {form.images.map((url, i) => (
                <li key={i} className="flex items-center gap-2">
                  <SafeImage src={url.trim()} alt={`Preview ${i + 1}`} className="h-12 w-12 shrink-0 rounded-lg border border-ink-900/10 object-cover" />
                  <input
                    type="url"
                    inputMode="url"
                    value={url}
                    aria-label={`Image URL ${i + 1}`}
                    onChange={(e) => set("images", form.images.map((u, idx) => (idx === i ? e.target.value : u)))}
                    placeholder="https://..."
                    className="field"
                  />
                  <button type="button" disabled={form.images.length === 1} onClick={() => set("images", form.images.filter((_, idx) => idx !== i))} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg hover:bg-sand-100 disabled:opacity-30" aria-label={`Remove image ${i + 1}`}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            {form.images.length < 8 && (
              <button type="button" onClick={() => set("images", [...form.images, ""])} className="btn-outline btn-sm mt-2">
                <Plus className="h-4 w-4" /> Add image
              </button>
            )}
            {err("images")}
          </section>

          <section className="rounded-xl border border-ink-900/10 bg-sand-50 p-4">
            <h3 className="font-semibold">Pricing</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="pm-cost" className="label">Meesho cost (₹)</label>
                <input id="pm-cost" type="number" inputMode="numeric" min={1} value={form.meeshoCost} onChange={(e) => set("meeshoCost", e.target.value)} className={`field ${errors.meeshoCost ? "field-error" : ""}`} />
                {err("meeshoCost")}
              </div>
              <div>
                <label htmlFor="pm-margin" className="label">Margin</label>
                <div className="flex gap-2">
                  <select aria-label="Margin type" value={form.marginType} onChange={(e) => set("marginType", e.target.value as MarginType)} className="field w-20 px-2">
                    <option value="fixed">₹</option>
                    <option value="percentage">%</option>
                  </select>
                  <input id="pm-margin" type="number" inputMode="decimal" min={0} value={form.marginValue} onChange={(e) => set("marginValue", e.target.value)} className={`field ${errors.marginValue ? "field-error" : ""}`} />
                </div>
                {err("marginValue")}
              </div>
              <div>
                <label htmlFor="pm-mrp" className="label">MRP (₹, optional)</label>
                <input id="pm-mrp" type="number" inputMode="numeric" min={1} value={form.mrp} onChange={(e) => set("mrp", e.target.value)} placeholder={`Auto ${formatINR(preview.mrp)}`} className="field" />
                {err("mrp")}
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-ink-500">Customer price</p>
                <p className="text-xl font-bold">{formatINR(preview.sellingPrice)}</p>
              </div>
              <div className="rounded-lg bg-white p-3">
                <p className="text-xs text-ink-500">Strikethrough MRP</p>
                <p className="text-xl font-bold text-ink-400 line-through">{formatINR(preview.mrp)}</p>
              </div>
              <div className={`rounded-lg p-3 ${preview.profitPerUnit > 0 ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
                <p className="text-xs">Your profit / unit</p>
                <p className="text-xl font-bold">{formatINR(preview.profitPerUnit)}</p>
              </div>
            </div>
          </section>

          {saveError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{saveError}</p>}
        </div>

        <div className="flex justify-end gap-3 border-t border-ink-900/10 px-5 py-3">
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} {product ? "Save changes" : "Add product"}
          </button>
        </div>
      </form>
    </div>
  );
}
