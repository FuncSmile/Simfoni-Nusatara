import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  EncyclopediaManifestSchema,
  type EncyclopediaManifest,
  type EncyclopediaPage,
} from '../../types/schema';
import { useAudio } from '../../hooks/useAudio';
import { FlipbookEngine } from './FlipbookEngine';
import { MobilePageReader } from './MobilePageReader';

/**
 * Decoupled Encyclopedia Reader (PRD Section 4 - Modul 3).
 * Loads /assets/ensiklopedia/manifest.json dynamically so content can be updated
 * independently without modifying source code.
 */
export function EncyclopediaView() {
  const { playPageFlip, playWoodTap } = useAudio();
  const [manifest, setManifest] = useState<EncyclopediaManifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= 900);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/assets/ensiklopedia/manifest.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!active) return;
        const parsed = EncyclopediaManifestSchema.parse(json);
        setManifest(parsed);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Gagal memuat ensiklopedia');
      });
    return () => {
      active = false;
    };
  }, []);

  const allPages = useMemo<EncyclopediaPage[]>(() => {
    if (!manifest) return [];
    return manifest.sections.flatMap((sec) => sec.pages);
  }, [manifest]);

  const activeSectionId = useMemo(() => {
    if (!manifest || !allPages[pageIdx]) return '';
    const currentNum = allPages[pageIdx].pageNumber;
    const found = manifest.sections.find((s) =>
      s.pages.some((p) => p.pageNumber === currentNum)
    );
    return found?.id ?? '';
  }, [manifest, allPages, pageIdx]);

  const goToPage = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(allPages.length - 1, nextIdx));
    if (clamped !== pageIdx) {
      playPageFlip();
      setPageIdx(clamped);
    }
  };

  if (error) {
    return (
      <div className="fixed inset-0 z-20 flex items-center justify-center paper-surface p-6 pt-20">
        <div className="rounded-2xl tactile-card max-w-md p-6 text-center">
          <p className="font-display text-lg font-bold text-terracotta">
            Manifest Ensiklopedia Belum Tersedia
          </p>
          <p className="mt-2 text-xs text-brown-light">Detail: {error}</p>
        </div>
      </div>
    );
  }

  if (!manifest) {
    return (
      <div className="fixed inset-0 z-20 flex items-center justify-center paper-surface pt-20">
        <p className="font-display text-lg font-bold text-brown">
          Membuka buku ensiklopedia Nusantara...
        </p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-20 flex flex-col paper-surface pt-14 pb-20 md:flex-row">
      {/* Desktop Left Table of Contents Sidebar / Mobile Drawer */}
      <aside
        className={`${
          tocOpen ? 'fixed inset-y-14 left-0 z-30 flex w-72 shadow-2xl' : 'hidden'
        } md:static md:flex md:w-68 flex-col border-r-2 border-brown/20 bg-cream p-4`}
      >
        <div className="flex items-center justify-between border-b-2 border-brown/15 pb-2.5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-brown">
            <BookOpen className="h-4 w-4 text-terracotta" />
            Daftar Isi Bab
          </h2>
          <button
            type="button"
            onClick={() => setTocOpen(false)}
            className="cursor-pointer text-xs font-bold text-terracotta md:hidden"
          >
            Tutup
          </button>
        </div>

        <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-1">
          {manifest.sections.map((sec, idx) => {
            const firstPage = sec.pages[0];
            const targetIndex = firstPage
              ? allPages.findIndex((p) => p.pageNumber === firstPage.pageNumber)
              : 0;
            const isActive = sec.id === activeSectionId;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  goToPage(targetIndex);
                  setTocOpen(false);
                }}
                className={`cursor-pointer flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors ${
                  isActive
                    ? 'border-brown bg-terracotta text-cream'
                    : 'border-brown/20 bg-white/75 text-brown hover:bg-golden-soft'
                }`}
              >
                <span className="truncate">
                  {idx + 1}. {sec.title}
                </span>
                <span className="ml-2 shrink-0 opacity-80">
                  Hal. {firstPage?.pageNumber ?? 1}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Reader Stage */}
      <div className="flex flex-1 flex-col overflow-hidden p-3 md:p-5">
        {/* Controls Toolbar */}
        <div className="mx-auto mb-3 flex w-full max-w-4xl flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-brown/25 bg-cream px-3 py-2 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playWoodTap();
                setTocOpen((v) => !v);
              }}
              className="cursor-pointer flex items-center gap-1 rounded-xl border border-brown/30 bg-cream-dark px-2.5 py-1.5 text-xs font-bold text-brown md:hidden"
            >
              <List className="h-3.5 w-3.5" />
              Daftar Bab
            </button>
            <span className="text-xs font-extrabold text-brown">
              Halaman {pageIdx + 1} dari {allPages.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goToPage(pageIdx - (isDesktop ? 2 : 1))}
              disabled={pageIdx <= 0}
              className="cursor-pointer tactile-btn flex items-center gap-1 rounded-xl border-2 border-brown bg-cream px-3 py-1 text-xs font-extrabold text-brown hover:bg-golden-soft disabled:cursor-not-allowed disabled:bg-cream-dark disabled:text-brown-light"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>
            <button
              type="button"
              onClick={() => goToPage(pageIdx + (isDesktop ? 2 : 1))}
              disabled={pageIdx >= allPages.length - 1}
              className="cursor-pointer tactile-btn flex items-center gap-1 rounded-xl border-2 border-brown bg-terracotta px-3 py-1 text-xs font-extrabold text-cream hover:bg-terracotta-dark disabled:opacity-40"
            >
              Berikutnya
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Zoom Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                playWoodTap();
                setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)));
              }}
              className="cursor-pointer rounded-lg border border-brown/30 bg-white/80 p-1.5 text-brown hover:bg-golden-soft"
              title="Perkecil"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center text-xs font-bold text-brown">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => {
                playWoodTap();
                setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)));
              }}
              className="cursor-pointer rounded-lg border border-brown/30 bg-white/80 p-1.5 text-brown hover:bg-golden-soft"
              title="Perbesar"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Flipbook (Desktop) or Single Swipe Reader (Mobile) */}
        <div className="flex-1 overflow-auto py-2">
          {isDesktop ? (
            <FlipbookEngine
              pages={allPages}
              currentPageIndex={pageIdx}
              zoom={zoom}
              onPageChange={(idx) => {
                playPageFlip();
                setPageIdx(idx);
              }}
            />
          ) : (
            <MobilePageReader
              pages={allPages}
              currentPageIndex={pageIdx}
              zoom={zoom}
              onPageChange={(idx) => goToPage(idx)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
