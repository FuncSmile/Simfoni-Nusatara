import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Home,
  Lightbulb,
  MapPin,
  Music,
  Sparkles,
  Utensils,
  Volume2,
} from 'lucide-react';
import { getProvinceById, getRegionById, PROVINCES } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import { ProvinceIllustration } from '../lite/ProvinceIllustration';

const CHAPTERS = [
  { id: 0, label: '1. Profil & Peta', shortLabel: 'Profil', pages: 'Hal. 1–2', icon: Compass },
  { id: 1, label: '2. Rumah & Busana', shortLabel: 'Arsitektur', pages: 'Hal. 3–4', icon: Home },
  { id: 2, label: '3. Bahasa, Tari & Rasa', shortLabel: 'Seni & Rasa', pages: 'Hal. 5–6', icon: Utensils },
  { id: 3, label: '4. Kearifan & Paspor', shortLabel: 'Kearifan', pages: 'Hal. 7–8', icon: Lightbulb },
];

/**
 * Full-Screen 3D Open Hardcover Encyclopedia Book for Province Detail.
 * Combines tactile 3D book geometry, page-turn physics, and interactive 2D illustrations.
 */
export function ProvinceStoryPanel() {
  const activeProvinceId = useAppStore((s) => s.activeProvinceId);
  const activeHotspotId = useAppStore((s) => s.activeHotspotId);
  const visitedProvinces = useAppStore((s) => s.visitedProvinces);

  const selectRegion = useAppStore((s) => s.selectRegion);
  const selectProvince = useAppStore((s) => s.selectProvince);
  const enterDiorama = useAppStore((s) => s.enterDiorama);
  const setActiveHotspot = useAppStore((s) => s.setActiveHotspot);
  const { playWoodTap, playPageFlip, playInstrumentSample } = useAudio();

  const [spreadIdx, setSpreadIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const province = getProvinceById(activeProvinceId);

  useEffect(() => {
    setSpreadIdx(0);
    setDirection(1);
    if (province?.showcase3D.hotspots[0]) {
      setActiveHotspot(province.showcase3D.hotspots[0].id);
    }
  }, [activeProvinceId, province, setActiveHotspot]);

  // Keyboard navigation (ArrowLeft / ArrowRight) for turning book pages
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setSpreadIdx((prev) => {
          if (prev < CHAPTERS.length - 1) {
            setDirection(1);
            playPageFlip();
            return prev + 1;
          }
          return prev;
        });
      } else if (e.key === 'ArrowLeft') {
        setSpreadIdx((prev) => {
          if (prev > 0) {
            setDirection(-1);
            playPageFlip();
            return prev - 1;
          }
          return prev;
        });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [playPageFlip]);

  if (!province) return null;

  const region = getRegionById(province.regionId);
  const currentIdx = PROVINCES.findIndex((p) => p.id === province.id);
  const prevProv = PROVINCES[(currentIdx - 1 + PROVINCES.length) % PROVINCES.length];
  const nextProv = PROVINCES[(currentIdx + 1) % PROVINCES.length];

  const turnSpread = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, nextIdx));
    if (clamped === spreadIdx) return;
    setDirection(clamped > spreadIdx ? 1 : -1);
    playPageFlip();
    setSpreadIdx(clamped);
  };

  const activeHotspot =
    province.showcase3D.hotspots.find((h) => h.id === activeHotspotId) ??
    province.showcase3D.hotspots[0];

  const leftPageNum = spreadIdx * 2 + 1;
  const rightPageNum = spreadIdx * 2 + 2;

  return (
    <section className="book-desk-stage fixed inset-x-0 bottom-0 top-14 z-20 flex flex-col items-center justify-center overflow-y-auto px-3 py-3 md:px-6 md:py-4">
      <div className="flex h-full max-h-[750px] w-full max-w-[1160px] flex-col">
        {/* Top Book Utility Bar */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-brown/30 bg-cream/95 px-4 py-2 shadow-sm">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                playWoodTap();
                selectRegion(province.regionId);
              }}
              className="cursor-pointer tactile-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-brown bg-cream px-3 py-1 text-xs font-extrabold text-terracotta hover:bg-golden-soft"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke {region?.shortName ?? 'Wilayah'}
            </button>
            <span className="rounded-full border border-brown/25 bg-cream-dark px-3 py-1 text-xs font-extrabold text-brown">
              Provinsi {currentIdx + 1} / 38
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playWoodTap();
                playInstrumentSample(province.regionId, province.showcase3D.ambientAudioUrl);
              }}
              className="cursor-pointer tactile-btn flex items-center gap-1.5 rounded-xl border-2 border-brown bg-golden px-3.5 py-1 text-xs font-extrabold text-brown hover:bg-golden-soft"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Putar Musik Daerah
            </button>

            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  selectProvince(prevProv.id, prevProv.regionId);
                }}
                className="cursor-pointer flex items-center gap-1 rounded-xl border border-brown/30 bg-cream-dark/60 px-2.5 py-1 text-xs font-bold text-brown hover:bg-golden-soft"
                title={`Sebelumnya: ${prevProv.name}`}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="max-w-[110px] truncate">{prevProv.name}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  selectProvince(nextProv.id, nextProv.regionId);
                }}
                className="cursor-pointer flex items-center gap-1 rounded-xl border border-brown/30 bg-cream-dark/60 px-2.5 py-1 text-xs font-bold text-brown hover:bg-golden-soft"
                title={`Berikutnya: ${nextProv.name}`}
              >
                <span className="max-w-[110px] truncate">{nextProv.name}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Die-Cut Chapter Tabs along top of the Hardcover */}
        <div className="flex items-end gap-1.5 px-5">
          {CHAPTERS.map((ch) => {
            const Icon = ch.icon;
            const active = spreadIdx === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => turnSpread(ch.id)}
                className={`cursor-pointer flex items-center gap-1.5 rounded-t-xl border-2 border-b-0 px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                  active
                    ? '-mb-[2px] z-10 border-brown bg-cream text-terracotta shadow-sm'
                    : 'border-brown/45 bg-golden-soft/80 text-brown hover:bg-golden-soft'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{ch.label}</span>
                <span className="md:hidden">{ch.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* 3D Open Hardcover Encyclopedia Book Stage */}
        <div className="book-3d-stage relative flex flex-1 min-h-0 flex-col">
          <div className="book-hardcover flex flex-1 min-h-0 flex-col p-2.5 md:p-4">
            {/* Brass corner clasps */}
            <span className="pointer-events-none absolute left-2 top-2 h-4 w-4 rounded-tl-md border-l-2 border-t-2 border-golden/75" />
            <span className="pointer-events-none absolute right-2 top-2 h-4 w-4 rounded-tr-md border-r-2 border-t-2 border-golden/75" />
            <span className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-golden/75" />
            <span className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 rounded-br-md border-b-2 border-r-2 border-golden/75" />

            {/* Stacked Paper Edges + Open Two-Page Spread */}
            <div className="relative flex flex-1 min-h-0 items-stretch overflow-hidden rounded-xl border-2 border-brown/40 bg-cream">
              {/* Left page-edge thickness */}
              <div className="book-paper-stack-left hidden w-3.5 shrink-0 border-r border-brown/25 md:block" />

              {/* Animated 3D Page Spread */}
              <div className="relative flex flex-1 min-h-0 overflow-hidden">
                {/* Center binding gutter & bookmark ribbon */}
                <div className="book-spine-gutter pointer-events-none absolute bottom-0 left-1/2 top-0 z-10 hidden w-9 -translate-x-1/2 md:block" />
                <div className="pointer-events-none absolute left-1/2 top-0 z-10 hidden -translate-x-1/2 md:block">
                  <div
                    className="h-11 w-4 bg-terracotta shadow-sm"
                    style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)' }}
                  />
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${province.id}-spread-${spreadIdx}`}
                    initial={{
                      opacity: 0.5,
                      rotateY: direction > 0 ? 14 : -14,
                      scale: 0.99,
                    }}
                    animate={{
                      opacity: 1,
                      rotateY: 0,
                      scale: 1,
                    }}
                    exit={{
                      opacity: 0.4,
                      rotateY: direction > 0 ? -14 : 14,
                      scale: 0.99,
                    }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    style={{ transformOrigin: 'center center' }}
                    className="grid flex-1 min-h-0 grid-cols-1 overflow-y-auto md:grid-cols-2 md:overflow-hidden"
                  >
                    {/* ================= LEFT PAGE ================= */}
                    <div className="book-page-left relative flex flex-col justify-between border-b-2 border-brown/15 p-5 md:overflow-y-auto md:border-b-0 md:border-r md:border-brown/15 md:p-7">
                      <div className="flex h-full flex-col justify-between gap-4">
                        <div>
                          <div className="flex items-center justify-between border-b-2 border-brown/15 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-brown-light">
                            <span className="flex items-center gap-1.5">
                              <BookOpen className="h-3.5 w-3.5 text-terracotta" />
                              Ensiklopedia Simfoni Nusantara
                            </span>
                            <span>Halaman {leftPageNum}</span>
                          </div>

                          {/* SPREAD 1 LEFT: Cover & Region Map Plate */}
                          {spreadIdx === 0 && (
                            <div className="mt-4 space-y-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span
                                  className="inline-flex items-center gap-1.5 rounded-full border border-brown px-3 py-1 text-xs font-extrabold text-cream"
                                  style={{ backgroundColor: region?.color ?? '#C86446' }}
                                >
                                  <MapPin className="h-3.5 w-3.5" />
                                  {region?.name}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full border border-sage bg-sage-soft px-2.5 py-0.5 text-[11px] font-extrabold text-brown">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                                  Dikunjungi
                                </span>
                              </div>

                              <div>
                                <h1 className="font-display text-3xl font-bold leading-tight text-brown md:text-4xl">
                                  {province.name}
                                </h1>
                                <p className="mt-1 text-sm font-bold text-terracotta">
                                  Ibu Kota Provinsi: {province.capital}
                                </p>
                              </div>

                              {region && (
                                <div className="rounded-2xl border-2 border-brown/25 bg-muted-blue-soft/65 p-3 shadow-inner">
                                  <svg
                                    viewBox={`${region.liteViewBoxFocus.x} ${region.liteViewBoxFocus.y} ${region.liteViewBoxFocus.w} ${region.liteViewBoxFocus.h}`}
                                    className="h-44 w-full"
                                    role="img"
                                    aria-label={`Peta lokasi ${province.name}`}
                                  >
                                    <path
                                      d={region.svgPath}
                                      fill={region.color}
                                      stroke="#F6EFE2"
                                      strokeWidth="1.5"
                                    />
                                    <circle
                                      cx={province.litePinPosition[0]}
                                      cy={province.litePinPosition[1]}
                                      r="9"
                                      fill="#E3B23C"
                                      stroke="#4A3525"
                                      strokeWidth="2.5"
                                    />
                                  </svg>
                                  <p className="mt-1.5 text-center text-xs font-bold text-brown">
                                    Letak {province.name} di {region.name}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {/* SPREAD 2 LEFT: Interactive 2D Architectural Plate inside the Book */}
                          {spreadIdx === 1 && (
                            <div className="mt-4 space-y-3">
                              <div>
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-brown-light">
                                  Ilustrasi Arsitektur Tradisional
                                </p>
                                <h2 className="font-display text-2xl font-bold text-terracotta">
                                  {province.content.traditionalHouse}
                                </h2>
                              </div>

                              <div className="relative rounded-2xl border-2 border-brown/25 bg-cream-dark/55 p-3 shadow-inner">
                                <div className="relative mx-auto w-full max-w-sm">
                                  <ProvinceIllustration
                                    modelType={province.showcase3D.modelType}
                                    accentColor={province.showcase3D.accentColor}
                                    roofColor={province.showcase3D.roofColor}
                                    className="h-56 w-full"
                                  />
                                  {province.showcase3D.hotspots.map((hs, idx) => {
                                    const isActive = activeHotspot?.id === hs.id;
                                    return (
                                      <button
                                        key={hs.id}
                                        type="button"
                                        onClick={() => {
                                          playWoodTap();
                                          setActiveHotspot(hs.id);
                                        }}
                                        style={{
                                          left: `${hs.litePosition[0]}%`,
                                          top: `${hs.litePosition[1]}%`,
                                        }}
                                        className={`cursor-pointer absolute -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-brown text-xs font-extrabold shadow-md transition-transform hover:scale-110 ${
                                          isActive
                                            ? 'bg-terracotta text-cream scale-115'
                                            : 'bg-golden text-brown'
                                        }`}
                                        title={hs.title}
                                      >
                                        {idx + 1}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {activeHotspot && (
                                <div className="rounded-xl border-2 border-terracotta/50 bg-golden-soft/75 px-3.5 py-2.5">
                                  <p className="font-display text-xs font-bold text-terracotta">
                                    Bagian Terpilih: {activeHotspot.title}
                                  </p>
                                  <p className="mt-0.5 text-xs leading-relaxed text-brown">
                                    {activeHotspot.fact}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}

                          {/* SPREAD 3 LEFT: Language & Traditional Dance */}
                          {spreadIdx === 2 && (
                            <div className="mt-4 space-y-4">
                              <div>
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-brown-light">
                                  Ekspresi Budaya Daerah
                                </p>
                                <h2 className="font-display text-2xl font-bold text-terracotta">
                                  Bahasa & Seni Tari
                                </h2>
                              </div>

                              <div className="rounded-2xl border-2 border-brown/20 bg-white/85 p-4 shadow-sm">
                                <p className="text-xs font-extrabold uppercase tracking-wide text-terracotta">
                                  Bahasa Daerah
                                </p>
                                <p className="mt-1.5 font-display text-lg font-bold text-brown">
                                  {province.content.regionalLanguage}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-brown-light">
                                  Bahasa daerah menjadi alat komunikasi hangat dalam keluarga dan upacara adat setempat.
                                </p>
                              </div>

                              <div className="rounded-2xl border-2 border-brown/20 bg-white/85 p-4 shadow-sm">
                                <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-terracotta">
                                  <Sparkles className="h-4 w-4 text-golden" />
                                  Tarian Tradisional
                                </p>
                                <p className="mt-1.5 font-display text-lg font-bold text-brown">
                                  {province.content.traditionalDance}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-brown-light">
                                  Gerak tari mencerminkan rasa syukur, persatuan warga, dan keindahan alam {province.name}.
                                </p>
                              </div>
                            </div>
                          )}

                          {/* SPREAD 4 LEFT: Local Wisdom & Did You Know */}
                          {spreadIdx === 3 && (
                            <div className="mt-4 space-y-4">
                              <div>
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-brown-light">
                                  Nilai Luhur Nusantara
                                </p>
                                <h2 className="font-display text-2xl font-bold text-terracotta">
                                  Tradisi & Kearifan Lokal
                                </h2>
                              </div>

                              <div className="rounded-2xl border-2 border-brown/20 bg-white/85 p-4 shadow-sm">
                                <p className="text-sm leading-relaxed text-brown">
                                  {province.content.localWisdom}
                                </p>
                              </div>

                              <div className="rounded-2xl border-2 border-golden bg-golden-soft/85 p-4 shadow-sm">
                                <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-brown">
                                  <Lightbulb className="h-4 w-4 text-terracotta" />
                                  Tahukah Kamu?
                                </p>
                                <p className="mt-1.5 text-sm font-semibold leading-relaxed text-brown">
                                  {province.content.didYouKnow}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>

                        <p className="border-t border-brown/15 pt-2 text-[11px] font-bold italic text-brown-light">
                          Bab Wilayah {region?.shortName} • {province.name}
                        </p>
                      </div>
                    </div>

                    {/* ================= RIGHT PAGE ================= */}
                    <div className="book-page-right relative flex flex-col justify-between p-5 md:overflow-y-auto md:p-7">
                      <div className="flex h-full flex-col justify-between gap-4">
                        <div>
                          <div className="flex items-center justify-between border-b-2 border-brown/15 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-brown-light">
                            <span>{CHAPTERS[spreadIdx]?.shortLabel}</span>
                            <span>Halaman {rightPageNum}</span>
                          </div>

                          {/* SPREAD 1 RIGHT: Overview, 2x2 Quick Facts, Teaser */}
                          {spreadIdx === 0 && (
                            <div className="mt-4 space-y-4">
                              <div className="rounded-2xl border-2 border-brown/20 bg-white/85 p-4 shadow-sm">
                                <h3 className="font-display text-base font-bold text-terracotta">
                                  Gambaran Umum & Geografis
                                </h3>
                                <p className="mt-1.5 text-sm leading-relaxed text-brown">
                                  {province.content.overview}
                                </p>
                              </div>

                              <div className="grid grid-cols-2 gap-2.5">
                                <div className="rounded-xl border border-brown/25 bg-cream-dark/65 p-3">
                                  <p className="text-[10px] font-extrabold uppercase text-brown-light">
                                    Rumah Adat
                                  </p>
                                  <p className="mt-0.5 text-xs font-extrabold text-brown">
                                    {province.content.traditionalHouse}
                                  </p>
                                </div>
                                <div className="rounded-xl border border-brown/25 bg-cream-dark/65 p-3">
                                  <p className="text-[10px] font-extrabold uppercase text-brown-light">
                                    Pakaian Adat
                                  </p>
                                  <p className="mt-0.5 text-xs font-extrabold text-brown">
                                    {province.content.traditionalClothing}
                                  </p>
                                </div>
                                <div className="rounded-xl border border-brown/25 bg-cream-dark/65 p-3">
                                  <p className="text-[10px] font-extrabold uppercase text-brown-light">
                                    Alat Musik
                                  </p>
                                  <p className="mt-0.5 text-xs font-extrabold text-brown">
                                    {province.content.musicalInstrument}
                                  </p>
                                </div>
                                <div className="rounded-xl border border-brown/25 bg-cream-dark/65 p-3">
                                  <p className="text-[10px] font-extrabold uppercase text-brown-light">
                                    Makanan Khas
                                  </p>
                                  <p className="mt-0.5 text-xs font-extrabold text-brown">
                                    {province.content.traditionalFood}
                                  </p>
                                </div>
                              </div>

                              <div className="rounded-xl border border-golden bg-golden-soft/75 p-3">
                                <p className="text-xs font-bold text-brown">
                                  💡 Balik ke <strong>Halaman 3–4</strong> untuk mengeksplorasi bagian rumah adat & busana daerah!
                                </p>
                              </div>
                            </div>
                          )}

                          {/* SPREAD 2 RIGHT: Architecture Details List + Clothing & Palette */}
                          {spreadIdx === 1 && (
                            <div className="mt-4 space-y-3.5">
                              <div>
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-brown-light">
                                  Penjelasan Bagian Rumah & Busana
                                </p>
                                <h3 className="font-display text-xl font-bold text-terracotta">
                                  Ciri Khas & Pakaian Adat
                                </h3>
                              </div>

                              <div className="space-y-2">
                                {province.showcase3D.hotspots.map((hs, idx) => {
                                  const isSelected = activeHotspot?.id === hs.id;
                                  return (
                                    <button
                                      key={hs.id}
                                      type="button"
                                      onClick={() => {
                                        playWoodTap();
                                        setActiveHotspot(hs.id);
                                      }}
                                      className={`cursor-pointer flex w-full items-start gap-2.5 rounded-xl border-2 px-3 py-2 text-left transition-colors ${
                                        isSelected
                                          ? 'border-terracotta bg-golden-soft shadow-sm'
                                          : 'border-brown/20 bg-white/85 hover:bg-golden-soft/55'
                                      }`}
                                    >
                                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-terracotta text-[11px] font-extrabold text-cream">
                                        {idx + 1}
                                      </span>
                                      <div>
                                        <p className="text-xs font-extrabold text-brown">
                                          {hs.title}
                                        </p>
                                        <p className="mt-0.5 text-[11px] leading-snug text-brown-light">
                                          {hs.fact}
                                        </p>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="rounded-2xl border-2 border-brown/20 bg-white/85 p-3.5 shadow-sm">
                                <p className="text-[10px] font-extrabold uppercase tracking-wide text-brown-light">
                                  Pakaian Tradisional
                                </p>
                                <p className="mt-0.5 font-display text-base font-bold text-brown">
                                  {province.content.traditionalClothing}
                                </p>
                                <div className="mt-2.5 flex flex-wrap items-center gap-4 border-t border-brown/15 pt-2">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className="h-5 w-5 rounded-md border-2 border-brown"
                                      style={{ backgroundColor: province.showcase3D.roofColor }}
                                    />
                                    <span className="text-[11px] font-bold text-brown">
                                      Warna Atap Alami
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className="h-5 w-5 rounded-md border-2 border-brown"
                                      style={{ backgroundColor: province.showcase3D.accentColor }}
                                    />
                                    <span className="text-[11px] font-bold text-brown">
                                      Aksen Kerajinan
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* SPREAD 3 RIGHT: Musical Instrument + Traditional Food */}
                          {spreadIdx === 2 && (
                            <div className="mt-4 space-y-4">
                              <div>
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-brown-light">
                                  Harmoni & Cita Rasa
                                </p>
                                <h3 className="font-display text-2xl font-bold text-terracotta">
                                  Alat Musik & Kuliner Khas
                                </h3>
                              </div>

                              <div className="rounded-2xl border-2 border-brown/20 bg-white/85 p-4 shadow-sm">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-terracotta">
                                    <Music className="h-4 w-4 text-golden" />
                                    Alat Musik Tradisional
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      playWoodTap();
                                      playInstrumentSample(
                                        province.regionId,
                                        province.showcase3D.ambientAudioUrl
                                      );
                                    }}
                                    className="cursor-pointer tactile-btn rounded-xl border-2 border-brown bg-golden px-3 py-1 text-xs font-extrabold text-brown hover:bg-golden-soft"
                                  >
                                    ▶ Putar Nada
                                  </button>
                                </div>
                                <p className="mt-1.5 font-display text-lg font-bold text-brown">
                                  {province.content.musicalInstrument}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-brown-light">
                                  Dengarkan ciri khas tangga nada daerah {region?.shortName} dengan menekan tombol Putar Nada.
                                </p>
                              </div>

                              <div className="rounded-2xl border-2 border-brown/20 bg-white/85 p-4 shadow-sm">
                                <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-terracotta">
                                  <Utensils className="h-4 w-4 text-terracotta" />
                                  Makanan Khas Daerah
                                </p>
                                <p className="mt-1.5 font-display text-lg font-bold text-brown">
                                  {province.content.traditionalFood}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-brown-light">
                                  Diolah menggunakan rempah-rempah asli Nusantara dan resep turun-temurun.
                                </p>
                              </div>
                            </div>
                          )}

                          {/* SPREAD 4 RIGHT: Explorer Passport Stamp & Actions */}
                          {spreadIdx === 3 && (
                            <div className="mt-4 space-y-4">
                              <div className="rounded-2xl border-2 border-dashed border-sage bg-sage-soft/75 p-5 text-center shadow-inner">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-sage bg-cream shadow-sm">
                                  <Award className="h-9 w-9 text-sage" />
                                </div>
                                <p className="mt-2 font-display text-xl font-bold text-brown">
                                  Stempel Penjelajah!
                                </p>
                                <p className="mt-1 text-xs font-semibold text-brown-light">
                                  Selamat! Kamu telah menuntaskan seluruh halaman ensiklopedia{' '}
                                  <strong>{province.name}</strong>.
                                </p>

                                <div className="mt-4">
                                  <div className="h-3 w-full overflow-hidden rounded-full border border-brown/30 bg-cream">
                                    <div
                                      className="h-full bg-sage transition-all duration-300"
                                      style={{
                                        width: `${Math.round((visitedProvinces.length / 38) * 100)}%`,
                                      }}
                                    />
                                  </div>
                                  <p className="mt-1.5 text-xs font-extrabold text-brown">
                                    Progres Penjelajahan: {visitedProvinces.length} / 38 Provinsi
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    playWoodTap();
                                    selectProvince(nextProv.id, nextProv.regionId);
                                  }}
                                  className="cursor-pointer tactile-btn flex items-center justify-center rounded-xl border-2 border-brown bg-terracotta px-4 py-2.5 text-xs font-extrabold text-cream hover:bg-terracotta-dark"
                                >
                                  Lanjut: {nextProv.name} →
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    playWoodTap();
                                    enterDiorama();
                                  }}
                                  className="cursor-pointer tactile-btn flex items-center justify-center rounded-xl border-2 border-brown bg-cream px-4 py-2.5 text-xs font-extrabold text-brown hover:bg-golden-soft"
                                >
                                  Peta 3D Indonesia
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-brown/15 pt-2 pr-7 text-[11px] font-bold italic text-brown-light">
                          <span className="whitespace-nowrap">IPAS Kelas IV SD</span>
                          {spreadIdx < CHAPTERS.length - 1 && (
                            <span className="hidden md:inline whitespace-nowrap text-terracotta">
                              Klik sudut atau Balik Halaman →
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Interactive curled page corner for turning forward */}
                      {spreadIdx < CHAPTERS.length - 1 && (
                        <button
                          type="button"
                          onClick={() => turnSpread(spreadIdx + 1)}
                          title="Klik sudut halaman untuk membalik ke halaman berikutnya"
                          className="book-page-curl cursor-pointer absolute bottom-1 right-1 hidden h-8 w-8 transition-transform hover:scale-110 md:block"
                        />
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right page-edge thickness */}
              <div className="book-paper-stack-right hidden w-3.5 shrink-0 border-l border-brown/25 md:block" />
            </div>

            {/* Book Bottom Page-Turning Strip */}
            <div className="mt-2.5 flex items-center justify-between gap-3 px-1">
              <button
                type="button"
                disabled={spreadIdx === 0}
                onClick={() => turnSpread(spreadIdx - 1)}
                className="cursor-pointer flex items-center gap-1.5 rounded-xl border border-golden/50 bg-cream px-4 py-1.5 text-xs font-extrabold text-brown hover:bg-golden-soft disabled:cursor-not-allowed disabled:bg-cream-dark/70 disabled:text-brown-light"
              >
                <ChevronLeft className="h-4 w-4" />
                Halaman Sebelumnya
              </button>

              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-1.5 sm:flex">
                  {CHAPTERS.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => turnSpread(ch.id)}
                      aria-label={`Buka ${ch.pages}`}
                      className={`cursor-pointer h-2.5 rounded-full transition-all ${
                        spreadIdx === ch.id
                          ? 'w-7 bg-golden'
                          : 'w-2.5 bg-cream/40 hover:bg-cream/70'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-extrabold text-golden-soft">
                  Hal. {leftPageNum}–{rightPageNum} dari 8
                </span>
              </div>

              <button
                type="button"
                disabled={spreadIdx === CHAPTERS.length - 1}
                onClick={() => turnSpread(spreadIdx + 1)}
                className="cursor-pointer flex items-center gap-1.5 rounded-xl border border-golden/50 bg-golden px-4 py-1.5 text-xs font-extrabold text-brown hover:bg-golden-soft disabled:cursor-not-allowed disabled:opacity-45"
              >
                Balik Halaman
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
