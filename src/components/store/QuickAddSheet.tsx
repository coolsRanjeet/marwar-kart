"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { OptionGroup } from "@/components/store/OptionGroup";
import { SafeImage } from "@/components/SafeImage";
import { formatINR } from "@/lib/format";
import type { PublicProduct } from "@/types";

interface Props {
  product: PublicProduct;
  actionLabel: string;
  onConfirm: (size: string, color: string) => void;
  onClose: () => void;
}

/** Size/color picker shown when a card's quick action needs a variant choice. */
export function QuickAddSheet({ product, actionLabel, onConfirm, onClose }: Props) {
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const confirm = () => {
    if ((product.sizes.length > 0 && !size) || (product.colors.length > 0 && !color)) {
      setShowErrors(true);
      return;
    }
    onConfirm(size, color);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Choose options for ${product.title}`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-4 rounded-t-3xl bg-white p-5 sm:rounded-3xl"
      >
        <div className="flex items-start gap-3">
          <SafeImage src={product.images[0] ?? ""} alt="" className="h-20 w-16 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-medium">{product.title}</p>
            <p className="mt-1 text-lg font-bold">{formatINR(product.sellingPrice)}</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sand-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        {product.sizes.length > 0 && (
          <OptionGroup label="Size" options={product.sizes} value={size} onChange={setSize} soldOut={product.soldOutOptions} error={showErrors && !size} />
        )}
        {product.colors.length > 0 && (
          <OptionGroup label="Color" options={product.colors} value={color} onChange={setColor} soldOut={product.soldOutOptions} error={showErrors && !color} />
        )}
        <button type="button" onClick={confirm} className="btn-primary w-full">
          {actionLabel}
        </button>
      </div>
    </div>
  );
}
