"use client";

import { ZoomIn } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { SafeImage } from "@/components/SafeImage";

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const pointerType = useRef<string>("mouse");

  const current = images[active] ?? "";

  const track = (e: PointerEvent<HTMLDivElement>) => {
    pointerType.current = e.pointerType;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin(`${x.toFixed(1)}% ${y.toFixed(1)}%`);
  };

  return (
    <div>
      <div
        className={`relative aspect-square touch-manipulation overflow-hidden rounded-xl bg-sand-100 ${zoomed ? "cursor-zoom-out" : "cursor-zoom-in"}`}
        // Mouse: hover to zoom. Touch/pen: tap to toggle.
        onPointerEnter={(e) => {
          track(e);
          if (e.pointerType === "mouse") setZoomed(true);
        }}
        onPointerMove={track}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setZoomed(false);
        }}
        onPointerDown={track}
        onClick={() => {
          if (pointerType.current !== "mouse") setZoomed((z) => !z);
        }}
        role="button"
        tabIndex={0}
        aria-pressed={zoomed}
        aria-label="Zoom product image"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setZoomed((z) => !z);
          }
        }}
      >
        <SafeImage
          src={current}
          alt={`${title}, image ${active + 1}`}
          eager
          className="h-full w-full object-cover transition-transform duration-200 ease-out"
          style={{ transform: zoomed ? "scale(2)" : "scale(1)", transformOrigin: origin }}
        />
        {!zoomed && (
          <span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium shadow">
            <ZoomIn className="h-3.5 w-3.5" /> Tap to zoom
          </span>
        )}
      </div>

      {images.length > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" role="group" aria-label="Product images">
          {images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              aria-pressed={i === active}
              aria-label={`Show image ${i + 1}`}
              onClick={() => {
                setActive(i);
                setZoomed(false);
              }}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 sm:h-20 sm:w-20 ${
                i === active ? "border-brand-600" : "border-transparent hover:border-ink-900/30"
              }`}
            >
              <SafeImage src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
