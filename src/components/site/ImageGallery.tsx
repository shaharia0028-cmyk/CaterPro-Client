"use client";

import { useState } from "react";
import Img from "./Img";

export default function ImageGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  if (!images.length) return <div className="aspect-[4/3] rounded-[var(--radius-card)] bg-linen" />;
  return (
    <div>
      <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] border border-parchment bg-linen">
        <Img src={images[active]} alt={alt} className="h-full w-full object-cover" loading="eager" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === active}
              className={`aspect-[4/3] overflow-hidden rounded border-2 ${i === active ? "border-pomegranate" : "border-transparent"}`}
            >
              <Img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
