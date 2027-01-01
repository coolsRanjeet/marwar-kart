"use client";

import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAdmin } from "@/components/admin/AdminContext";
import { formatINR } from "@/lib/format";
import { priceFromRule } from "@/lib/import/staging";
import { calculatePricing } from "@/lib/pricing";
import { settingsSchema } from "@/lib/settings";
import type { MarginType } from "@/types";

export function SettingsPanel() {
  const { settings, saveSettings, fail, ok } = useAdmin();
  const [markupType, setMarkupType] = useState<MarginType>(settings.markupType);
  const [markupValue, setMarkupValue] = useState(String(settings.markupValue));
  const [codEnabled, setCodEnabled] = useState(settings.codEnabled);
  const [threshold, setThreshold] = useState(String(settings.freeShippingThreshold));
  const [fee, setFee] = useState(String(settings.shippingFee));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const sampleCost = 300;
  const rule = { markupType, markupValue: Number(markupValue) || 0 };
  const sample = calculatePricing({ meeshoCost: sampleCost, marginType: rule.markupType, marginValue: rule.markupValue, charm: true });
  const mrp = priceFromRule(sampleCost, rule, "sample").mrp;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const parsed = settingsSchema.safeParse({
      markupType,
      markupValue: Number(markupValue),
      codEnabled,
      freeShippingThreshold: Number(threshold),
      shippingFee: Number(fee),
    });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Check the values");
    setSaving(true);
    try {
      await saveSettings(parsed.data);
      ok("Settings saved");
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="card max-w-2xl space-y-6 p-5" aria-label="Store settings">
      <section>
        <h2 className="text-lg font-bold">Default markup</h2>
        <p className="text-sm text-ink-500">Applied to imported products. You can still change each price in the review queue.</p>
        <div className="mt-3 flex gap-3">
          <select aria-label="Markup type" value={markupType} onChange={(e) => setMarkupType(e.target.value as MarginType)} className="field w-32">
            <option value="percentage">Percent (%)</option>
            <option value="fixed">Flat (₹)</option>
          </select>
          <input aria-label="Markup value" type="number" min={0} value={markupValue} onChange={(e) => setMarkupValue(e.target.value)} className="field w-32" />
        </div>
        <p className="mt-2 text-sm text-ink-600">
          Example: a {formatINR(sampleCost)} supplier price sells at <b>{formatINR(sample.sellingPrice)}</b> with a strikethrough MRP of{" "}
          <b>{mrp ? formatINR(mrp) : "-"}</b>. Prices round up to end in 9 when that is within ₹5.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Payments and delivery</h2>
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" checked={codEnabled} onChange={(e) => setCodEnabled(e.target.checked)} className="h-4 w-4 accent-brand-600" />
          Offer Cash on Delivery
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="st-threshold" className="label">Free delivery above (₹)</label>
            <input id="st-threshold" type="number" min={0} value={threshold} onChange={(e) => setThreshold(e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="st-fee" className="label">Delivery fee below that (₹)</label>
            <input id="st-fee" type="number" min={0} value={fee} onChange={(e) => setFee(e.target.value)} className="field" />
          </div>
        </div>
      </section>

      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
      <button type="submit" disabled={saving} className="btn-primary">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save settings
      </button>
    </form>
  );
}
