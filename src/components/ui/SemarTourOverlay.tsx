import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lightbulb,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { getProvinceById, getRegionById } from '../../data';
import { TOUR_PROVINCE_IDS } from '../../data/tourStops';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';

/**
 * Interactive Province Discovery Tour (7 iconic provinces across 7 Nusantara regions).
 * Renders as a clean floating editorial tooltip card at bottom-right so the illuminated
 * 3D Indonesia map remains bright, unobstructed, and interactive.
 */
export function SemarTourOverlay() {
  const isTourActive = useAppStore((s) => s.isTourActive);
  const currentView = useAppStore((s) => s.currentView);
  const tourStepIndex = useAppStore((s) => s.tourStepIndex);

  const setTourStep = useAppStore((s) => s.setTourStep);
  const closeTour = useAppStore((s) => s.closeTour);
  const selectProvince = useAppStore((s) => s.selectProvince);
  const selectRegion = useAppStore((s) => s.selectRegion);
  const { playWoodTap, playIslandPop, playInstrumentSample } = useAudio();

  const totalStops = TOUR_PROVINCE_IDS.length;
  const provId = TOUR_PROVINCE_IDS[tourStepIndex] ?? TOUR_PROVINCE_IDS[0];
  const province = getProvinceById(provId);
  const region = province ? getRegionById(province.regionId) : undefined;

  useEffect(() => {
    if (!isTourActive || currentView !== 'diorama' || !province) return;
    playIslandPop(province.regionId);
  }, [isTourActive, currentView, tourStepIndex, province, playIslandPop]);

  useEffect(() => {
    if (!isTourActive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeTour();
      } else if (e.key === 'ArrowRight') {
        if (tourStepIndex < totalStops - 1) {
          setTourStep(tourStepIndex + 1);
        } else {
          closeTour();
        }
      } else if (e.key === 'ArrowLeft' && tourStepIndex > 0) {
        setTourStep(tourStepIndex - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isTourActive, tourStepIndex, totalStops, setTourStep, closeTour]);

  if (!isTourActive || currentView !== 'diorama' || !province) return null;

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-3 z-40 flex justify-end px-3 md:bottom-5 md:px-5">
      <AnimatePresence mode="wait">
        <motion.aside
          key={province.id}
          initial={{ opacity: 0, y: 14, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="pointer-events-auto w-full max-w-[420px] rounded-3xl border-2 border-brown bg-cream/95 p-4 shadow-2xl md:p-5"
          aria-label={`Tur Jelajah Provinsi: ${province.name}`}
        >
          {/* Header: Semar Avatar + Tour Step + Region Badge + Close */}
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-brown bg-golden-soft">
                <svg viewBox="0 0 60 60" className="h-9 w-9">
                  <circle cx="30" cy="30" r="18" fill="#F2DEC2" stroke="#4A3525" strokeWidth="2.5" />
                  <path d="M16,24 Q30,10 44,24" fill="#2C2017" />
                  <path d="M30,12 Q37,3 41,14 Q33,17 30,12 Z" fill="#F6EFE2" stroke="#4A3525" strokeWidth="1.5" />
                  <circle cx="24" cy="29" r="2" fill="#4A3525" />
                  <circle cx="36" cy="29" r="2" fill="#4A3525" />
                  <path d="M24,37 Q30,42 36,37" fill="none" stroke="#C86446" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
                <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-cream bg-sage" />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-terracotta">
                    Tur Provinsi • {tourStepIndex + 1}/{totalStops}
                  </span>
                  {region && (
                    <span
                      className="rounded-full border border-brown px-2 py-0.5 text-[10px] font-extrabold text-cream"
                      style={{ backgroundColor: region.color }}
                    >
                      {region.shortName}
                    </span>
                  )}
                </div>
                <h3 className="mt-0.5 font-display text-lg font-bold leading-tight text-brown">
                  {province.name}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playWoodTap();
                closeTour();
              }}
              aria-label="Tutup tur provinsi"
              className="cursor-pointer rounded-lg p-1 text-brown-light hover:bg-cream-dark hover:text-brown"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Capital & Regional Instrument Audio */}
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-brown/15 bg-cream-dark/55 px-3 py-1.5">
            <span className="text-xs font-bold text-brown-light">
              Ibu Kota: <strong className="text-brown">{province.capital}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                playWoodTap();
                playInstrumentSample(province.regionId, province.showcase3D.ambientAudioUrl);
              }}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-brown bg-golden px-2.5 py-1 text-[11px] font-extrabold text-brown hover:bg-golden-soft"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Putar Nada
            </button>
          </div>

          {/* Golden Cultural Highlight */}
          <div className="mt-2.5 rounded-2xl border-2 border-golden bg-golden-soft/75 p-3">
            <p className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wide text-brown">
              <Lightbulb className="h-3.5 w-3.5 text-terracotta" />
              Tahukah Kamu?
            </p>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-brown">
              {province.content.didYouKnow}
            </p>
          </div>

          {/* 3-Column Identity Chips */}
          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            <div className="rounded-xl border border-brown/20 bg-white/85 p-2">
              <p className="text-[9px] font-extrabold uppercase text-brown-light">Rumah Adat</p>
              <p className="mt-0.5 line-clamp-2 text-[11px] font-bold leading-tight text-brown">
                {province.content.traditionalHouse}
              </p>
            </div>
            <div className="rounded-xl border border-brown/20 bg-white/85 p-2">
              <p className="text-[9px] font-extrabold uppercase text-brown-light">Tarian</p>
              <p className="mt-0.5 line-clamp-2 text-[11px] font-bold leading-tight text-brown">
                {province.content.traditionalDance}
              </p>
            </div>
            <div className="rounded-xl border border-brown/20 bg-white/85 p-2">
              <p className="text-[9px] font-extrabold uppercase text-brown-light">Alat Musik</p>
              <p className="mt-0.5 line-clamp-2 text-[11px] font-bold leading-tight text-brown">
                {province.content.musicalInstrument}
              </p>
            </div>
          </div>

          {/* Direct Action Row */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                playWoodTap();
                closeTour();
                selectProvince(province.id, province.regionId);
              }}
              className="cursor-pointer tactile-btn flex items-center justify-center gap-1.5 rounded-xl border-2 border-brown bg-terracotta px-3 py-2 text-xs font-extrabold text-cream hover:bg-terracotta-dark"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Buka Buku Provinsi</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playWoodTap();
                closeTour();
                selectRegion(province.regionId);
              }}
              className="cursor-pointer tactile-btn flex items-center justify-center gap-1.5 rounded-xl border-2 border-brown bg-cream px-3 py-2 text-xs font-extrabold text-brown hover:bg-golden-soft"
            >
              <Compass className="h-3.5 w-3.5 shrink-0 text-terracotta" />
              <span>Lihat {region?.shortName ?? 'Wilayah'}</span>
            </button>
          </div>

          {/* Footer Navigation Controls */}
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-brown/15 pt-2.5">
            {tourStepIndex > 0 ? (
              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  setTourStep(tourStepIndex - 1);
                }}
                className="cursor-pointer flex items-center gap-1 rounded-xl border border-brown/30 bg-cream-dark/70 px-2.5 py-1 text-xs font-bold text-brown hover:bg-golden-soft"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Sebelumnya
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  closeTour();
                }}
                className="cursor-pointer rounded-xl px-2 py-1 text-xs font-bold text-brown-light hover:text-brown"
              >
                Lewati Tur
              </button>
            )}

            <div className="flex items-center gap-1">
              {TOUR_PROVINCE_IDS.map((id, idx) => {
                const p = getProvinceById(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      playWoodTap();
                      setTourStep(idx);
                    }}
                    title={p?.name ?? `Provinsi ${idx + 1}`}
                    aria-label={`Tur ke ${p?.name ?? `Provinsi ${idx + 1}`}`}
                    className={`cursor-pointer h-2 rounded-full transition-all ${
                      idx === tourStepIndex
                        ? 'w-5 bg-terracotta'
                        : 'w-2 bg-brown/25 hover:bg-brown/45'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                playWoodTap();
                if (tourStepIndex < totalStops - 1) {
                  setTourStep(tourStepIndex + 1);
                } else {
                  closeTour();
                }
              }}
              className="cursor-pointer tactile-btn flex items-center gap-1 rounded-xl border-2 border-brown bg-golden px-3 py-1 text-xs font-extrabold text-brown hover:bg-golden-soft"
            >
              {tourStepIndex < totalStops - 1 ? (
                <>
                  Berikutnya
                  <ChevronRight className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Selesai
                </>
              )}
            </button>
          </div>
        </motion.aside>
      </AnimatePresence>
    </div>
  );
}
