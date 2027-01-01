"use client";

import { FileUp } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { formatINR } from "@/lib/format";
import { parseImportFile } from "@/lib/import/file-parser";
import { buildStagedDraft } from "@/lib/import/staging";
import type { AdminProduct, StagedProduct, StoreSettings } from "@/types";

interface Props {
  settings: StoreSettings;
  products: AdminProduct[];
  onDrafts: (drafts: StagedProduct[]) => void;
}

const MAX_BYTES = 5 * 1024 * 1024;

export function FileImport({ settings, products, onDrafts }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState("");
  const [preview, setPreview] = useState<StagedProduct[]>([]);
  const [skipped, setSkipped] = useState(0);
  const [error, setError] = useState("");

  const load = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setPreview([]);
    if (file.size > MAX_BYTES) return setError("That file is larger than 5 MB.");
    const result = parseImportFile(await file.text(), file.name);
    if (result.error) return setError(result.error);
    setFileName(file.name);
    setSkipped(result.skipped);
    setPreview(result.items.map((item) => buildStagedDraft(item, settings, products)));
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    void load(e.dataTransfer.files[0]);
  };

  const commit = () => {
    onDrafts(preview);
    setPreview([]);
    setFileName("");
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-8 text-center transition ${
          dragging ? "border-brand-600 bg-brand-50" : "border-ink-900/20 bg-white"
        }`}
      >
        <FileUp className="h-8 w-8 text-ink-400" />
        <p className="text-sm font-medium">Drag a JSON or CSV file here</p>
        <p className="text-xs text-ink-500">
          Columns: title, price, images (separated by |), sizes, category, description, rating, url. Up to 500 rows.
        </p>
        <button type="button" onClick={() => inputRef.current?.click()} className="btn-outline btn-sm mt-1">
          Choose file
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".json,.csv,application/json,text/csv"
          className="hidden"
          aria-label="Choose a JSON or CSV file"
          onChange={(e) => {
            void load(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p>}

      {preview.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm">
            <b>{fileName}</b>: {preview.length} product{preview.length === 1 ? "" : "s"} found
            {skipped > 0 && `, ${skipped} row${skipped === 1 ? "" : "s"} skipped (no title)`}. Check the preview, then add them to the review queue.
          </p>
          <div className="card max-h-80 overflow-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="sticky top-0 bg-sand-100 text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-3 py-2">Title</th>
                  <th className="px-3 py-2">Supplier price</th>
                  <th className="px-3 py-2">Images</th>
                  <th className="px-3 py-2">Category</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/10">
                {preview.slice(0, 100).map((d) => (
                  <tr key={d.stagingId}>
                    <td className="max-w-64 truncate px-3 py-2">{d.title}</td>
                    <td className="px-3 py-2 tabular-nums">{d.meeshoCost > 0 ? formatINR(d.meeshoCost) : "-"}</td>
                    <td className="px-3 py-2">{d.images.length}</td>
                    <td className="px-3 py-2">{d.category}</td>
                    <td className="px-3 py-2 text-xs">
                      {d.duplicateOfId ? <span className="text-amber-700">Will update existing</span> : <span className="text-green-700">New</span>}
                      {d.warnings.length > 0 && <span className="ml-2 text-red-700">{d.warnings.length} warning(s)</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={commit} className="btn-primary">Add {preview.length} to review queue</button>
            <button type="button" onClick={() => setPreview([])} className="btn-outline">Discard</button>
          </div>
        </div>
      )}
    </div>
  );
}
