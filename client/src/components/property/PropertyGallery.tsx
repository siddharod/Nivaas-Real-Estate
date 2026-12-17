import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { PropertyImage } from '../../types/property';

const FALLBACK_IMAGES: PropertyImage[] = [
  {
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    fileId: 'fallback-1',
  },
];

export function PropertyGallery({
  images,
  title,
}: {
  images: PropertyImage[];
  title: string;
}) {
  const displayImages = images.length > 0 ? images : FALLBACK_IMAGES;
  const [activeIndex, setActiveIndex] = useState(0);

  const prev = () =>
    setActiveIndex((idx) => (idx === 0 ? displayImages.length - 1 : idx - 1));
  const next = () =>
    setActiveIndex((idx) => (idx === displayImages.length - 1 ? 0 : idx + 1));

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-sand bg-subtle">
        <img
          src={displayImages[activeIndex].url}
          alt={`${title} view ${activeIndex + 1}`}
          className="h-full w-full object-cover"
        />

        {displayImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-surface/90 p-2 text-ink shadow-sm hover:bg-surface"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-surface/90 p-2 text-ink shadow-sm hover:bg-surface"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-ink/75 px-3 py-1 text-xs font-medium text-white">
              {activeIndex + 1} / {displayImages.length}
            </span>
          </>
        )}
      </div>

      {displayImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {displayImages.map((img, index) => (
            <button
              key={img.fileId + index}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`aspect-[16/10] overflow-hidden rounded-xl border-2 transition-all ${
                activeIndex === index
                  ? 'border-terracotta opacity-100'
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
