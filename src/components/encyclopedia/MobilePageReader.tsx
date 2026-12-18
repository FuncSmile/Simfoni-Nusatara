import { useRef } from 'react';
import type { EncyclopediaPage } from '../../types/schema';

interface MobilePageReaderProps {
  pages: EncyclopediaPage[];
  currentPageIndex: number;
  zoom: number;
  onPageChange: (index: number) => void;
}

/**
 * Touch-friendly single-page swipe reader for mobile and narrow tablet screens.
 */
export function MobilePageReader({
  pages,
  currentPageIndex,
  zoom,
  onPageChange,
}: MobilePageReaderProps) {
  const touchStartX = useRef<number | null>(null);
  const page = pages[currentPageIndex];

  if (!page) return null;

  return (
    <div
      className="flex w-full justify-center overflow-auto"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        if (delta < -45 && currentPageIndex < pages.length - 1) {
          onPageChange(currentPageIndex + 1);
        } else if (delta > 45 && currentPageIndex > 0) {
          onPageChange(currentPageIndex - 1);
        }
        touchStartX.current = null;
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl wood-frame p-2.5 transition-transform duration-200"
        style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
      >
        <div className="aspect-[3/4] w-full overflow-hidden rounded-xl border-2 border-brown/30 bg-cream">
          <img
            src={page.src}
            alt={page.alt}
            className="h-full w-full object-contain select-none"
          />
        </div>
      </div>
    </div>
  );
}
