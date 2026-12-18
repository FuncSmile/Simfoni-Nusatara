import React, { Component, forwardRef, useEffect, useRef } from 'react';
import HTMLFlipBook from 'react-pageflip';
import type { EncyclopediaPage } from '../../types/schema';

interface FlipbookPageProps {
  page: EncyclopediaPage;
}

const FlipbookPage = forwardRef<HTMLDivElement, FlipbookPageProps>(({ page }, ref) => (
  <div
    ref={ref}
    className="relative flex h-full w-full items-center justify-center overflow-hidden border border-brown/25 bg-cream shadow-inner"
  >
    <img
      src={page.src}
      alt={page.alt}
      className="h-full w-full object-contain select-none"
      draggable={false}
    />
  </div>
));
FlipbookPage.displayName = 'FlipbookPage';

interface FlipbookBoundaryState {
  hasError: boolean;
}

class FlipbookErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  FlipbookBoundaryState
> {
  state: FlipbookBoundaryState = { hasError: false };

  static getDerivedStateFromError(): FlipbookBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface FlipbookEngineProps {
  pages: EncyclopediaPage[];
  currentPageIndex: number;
  zoom: number;
  onPageChange: (index: number) => void;
}

interface FlipBookHandle {
  pageFlip?: () => {
    flip?: (index: number) => void;
  };
}

/**
 * Desktop 2-page spread Flipbook Engine backed by react-pageflip,
 * wrapped in an ErrorBoundary with a clean 2-page spread fallback.
 */
export function FlipbookEngine({
  pages,
  currentPageIndex,
  zoom,
  onPageChange,
}: FlipbookEngineProps) {
  const bookRef = useRef<FlipBookHandle | null>(null);

  useEffect(() => {
    const api = bookRef.current?.pageFlip?.();
    if (api && typeof api.flip === 'function') {
      try {
        api.flip(currentPageIndex);
      } catch {
        // Ignore if page index already matches
      }
    }
  }, [currentPageIndex]);

  const leftIdx = currentPageIndex % 2 === 0 ? currentPageIndex : currentPageIndex - 1;
  const leftPage = pages[leftIdx];
  const rightPage = pages[leftIdx + 1];

  const spreadFallback = (
    <div className="flex items-center justify-center gap-2 rounded-2xl wood-frame p-3">
      {leftPage && (
        <div className="aspect-[3/4] w-[360px] overflow-hidden rounded-l-xl border-2 border-brown/30 bg-cream shadow-md">
          <img src={leftPage.src} alt={leftPage.alt} className="h-full w-full object-contain" />
        </div>
      )}
      {rightPage && (
        <div className="aspect-[3/4] w-[360px] overflow-hidden rounded-r-xl border-2 border-brown/30 bg-cream shadow-md">
          <img src={rightPage.src} alt={rightPage.alt} className="h-full w-full object-contain" />
        </div>
      )}
    </div>
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TypedFlipBook = HTMLFlipBook as React.ComponentType<any>;

  return (
    <div
      className="flex items-center justify-center transition-transform duration-200"
      style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
    >
      <FlipbookErrorBoundary fallback={spreadFallback}>
        <div className="rounded-3xl wood-frame p-3 shadow-2xl">
          <TypedFlipBook
            ref={bookRef}
            width={380}
            height={507}
            size="fixed"
            minWidth={310}
            maxWidth={440}
            minHeight={415}
            maxHeight={585}
            showCover={false}
            mobileScrollSupport={false}
            useMouseEvents={true}
            maxShadowOpacity={0.3}
            onFlip={(e: { data: number }) => onPageChange(e.data)}
            className="mx-auto"
          >
            {pages.map((page) => (
              <FlipbookPage key={page.pageNumber} page={page} />
            ))}
          </TypedFlipBook>
        </div>
      </FlipbookErrorBoundary>
    </div>
  );
}
