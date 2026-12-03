"use client";

import { useState } from "react";

const FALLBACK_IMAGE = "/images/hero-community.jpg";

export function EventThumbnail({ src, alt, className = "" }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const resolvedSrc = src && failedSrc !== src ? src : FALLBACK_IMAGE;

  return (
    <img
      src={resolvedSrc}
      alt={alt || "Community event"}
      loading="lazy"
      onError={() => {
        if (src && failedSrc !== src) {
          setFailedSrc(src);
        }
      }}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
