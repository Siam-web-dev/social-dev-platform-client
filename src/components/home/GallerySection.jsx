import Image from "next/image";
import { GALLERY_ITEMS } from "@/lib/constants";

export function GallerySection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
          Gallery
        </h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Moments from community drives, tree plantations, and neighborhood workshops.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4">
        {GALLERY_ITEMS.map((item, index) => (
          <figure
            key={`${item.caption}-${index}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-secondary)] shadow-xs"
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes="(max-width: 640px) 50vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 py-2.5 text-xs font-medium text-white opacity-90 transition-opacity group-hover:opacity-100">
              {item.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
