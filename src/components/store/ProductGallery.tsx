"use client";

import { useRef, useState } from "react";
import { SafeImage } from "@/components/SafeImage";

/** Swipeable (scroll-snap) image carousel with a thumbnail strip. */
export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const list = images.length > 0 ? images : [""];

  const goTo = (index: number) => {
    const el = scroller.current;
    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
    setActive(index);
  };

  return (
    <div>
      <div className="relative">
        <div
          ref={scroller}
          onScroll={(e) => {
            const el = e.currentTarget;
            setActive(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
          }}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-2xl bg-sand-100"
          role="group"
          aria-roledescription="carousel"
          aria-label={`${title} images`}
        >
          {list.map((src, i) => (
            <div key={`${src}-${i}`} className="aspect-[4/5] w-full shrink-0 snap-center overflow-hidden">
              <SafeImage
                src={src}
                alt={`${title}, image ${i + 1} of ${list.length}`}
                eager={i === 0}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
        {list.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-ink-900/70 px-2.5 py-1 text-xs font-medium text-white" aria-hidden>
            {active + 1} / {list.length}
          </span>
        )}
      </div>

      {list.length > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" role="group" aria-label="Thumbnails">
          {list.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              aria-pressed={i === active}
              aria-label={`Show image ${i + 1}`}
              onClick={() => goTo(i)}
              className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 sm:h-24 sm:w-20 ${
                i === active ? "border-ink-900" : "border-transparent opacity-70 hover:opacity-100"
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
