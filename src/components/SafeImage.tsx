"use client";

import { ImageOff } from "lucide-react";
import { useState, type CSSProperties } from "react";

interface Props {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  style?: CSSProperties;
}

/** Plain <img> with a fallback: admins paste arbitrary image hosts, so next/image allow-listing doesn't fit. */
export function SafeImage({ src, alt, className = "", eager = false, style }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div
        className={`flex items-center justify-center bg-sand-200 text-ink-400 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-6 w-6" aria-hidden />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
    />
  );
}
