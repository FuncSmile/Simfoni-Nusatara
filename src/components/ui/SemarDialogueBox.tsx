import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Gamepad2,
  ListTree,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import { PROVINCES, getProvinceById, getRegionById } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import type { AppView } from '../../types/schema';

function getViewTips(
  view: AppView,
  regionName?: string,
  provinceName?: string,
  appMode?: '3d' | 'lite-2d'
): string[] {
  switch (view) {
    case 'diorama':
      return [
        'Seret peta 3D untuk memutar sudut pandang Indonesia, lalu ketuk salah satu dari 7 pulau untuk terbang masuk!',
        'Gulir mouse atau cubit layar untuk memperbesar pegunungan dan garis pantai Nusantara.',
        'Ingin langsung memilih daerah? Tekan tombol "38 Provinsi" di bar atas atau buka panduan cepat Semar!',
      ];
    case 'region':
      return [
        `Kamu sedang di ${regionName ?? 'wilayah pilihan'}! Ketuk pin kuning keemasan di peta atau pilih provinsi di panel kanan.`,
        'Pin berwarna hijau menandakan provinsi tersebut sudah pernah kamu kunjungi dan tercatat di progres belajarmu.',
      ];
    case 'province':
      return [
        `Selamat membaca buku ${provinceName ?? 'provinsi'}! Gunakan tab bab di atas buku atau tombol "Balik Halaman" di bawah.`,
        'Di Halaman 3–4, ketuk pin angka 1–3 pada ilustrasi rumah adat untuk melihat keunikan arsitekturnya.',
        'Tekan tombol "Putar Musik Daerah" di kanan atas buku untuk mendengarkan tangga nada khas daerah ini.',
      ];
    case 'encyclopedia':
      return [
        'Gunakan panel "Daftar Isi Bab" di kiri untuk melompat ke salah satu dari 12 bab ensiklopedia.',
        'Pakai tombol kaca pembesar (+ / -) di atas halaman jika ingin membaca tulisan lebih besar.',
      ];
    case 'activities':
      return [
        'Pilih salah satu dari 4 tantangan: Mengamati, Membandingkan, Kuis Drag & Drop, atau Proyek Mini cetak PDF!',
        'Setiap aktivitas yang kamu selesaikan akan mendapatkan lencana selesai otomatis.',
      ];
    case 'about':
      return [
        'Halaman ini menjelaskan tujuan belajar IPAS Kelas IV dan sumber referensi penyusunan materi.',
      ];
    default:
      return [
        appMode === 'lite-2d'
          ? 'Mode Ringan 2.5D aktif agar tetap lancar di semua perangkat!'
          : 'Semar siap menemanimu menjelajahi 38 provinsi Indonesia!',
      ];
  }
}

/**
 * Interactive Online Guide Companion (Semar).
 * Provides live contextual tips per page, expandable guided quick actions,
 * and 1-click launch for the Spotlight Walkthrough Tour.
 */
export function SemarDialogueBox() {
  const currentView = useAppStore((s) => s.currentView);
  const activeRegionId = useAppStore((s) => s.activeRegionId);
  const activeProvinceId = useAppStore((s) => s.activeProvinceId);
  const semarState = useAppStore((s) => s.semarState);
  const appMode = useAppStore((s) => s.appMode);
  const isTourActive = useAppStore((s) => s.isTourActive);
  const visitedProvinces = useAppStore((s) => s.visitedProvinces);
  const completedActivities = useAppStore((s) => s.completedActivities);

  const startTour = useAppStore((s) => s.startTour);
  const selectProvince = useAppStore((s) => s.selectProvince);
  const setRegionDrawerOpen = useAppStore((s) => s.setRegionDrawerOpen);
  const setView = useAppStore((s) => s.setView);
  const { playWoodTap } = useAudio();

  const [guideOpen, setGuideOpen] = useState(false);
  const [bubbleHidden, setBubbleHidden] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);

  const region = getRegionById(activeRegionId);
  const province = getProvinceById(activeProvinceId);

  const tips = useMemo(
    () => getViewTips(currentView, region?.name, province?.name, appMode),
    [currentView, region?.name, province?.name, appMode]
  );

  useEffect(() => {
    setTipIndex(0);
    // On full-screen province book, keep bubble tucked compactly so book controls stay 100% clear
    setBubbleHidden(currentView === 'province');
    setGuideOpen(false);
  }, [currentView, activeProvinceId]);

  if (!semarState.visible || currentView === 'opening' || isTourActive) {
    return null;
  }

  const activeTip = semarState.customMessage ?? tips[tipIndex % tips.length];

  const handleRecommendProvince = () => {
    playWoodTap();
    const unvisited = PROVINCES.filter((p) => !visitedProvinces.includes(p.id));
    const pool = unvisited.length > 0 ? unvisited : PROVINCES;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) {
      setGuideOpen(false);
      selectProvince(pick.id, pick.regionId);
    }
  };

  return (
    <div className="no-print fixed bottom-3 left-3 z-35 max-w-sm md:bottom-4 md:left-4">
      {/* Expandable Interactive Online Guide Panel */}
      <AnimatePresence>
        {guideOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-2.5 w-[330px] max-w-[calc(100vw-24px)] rounded-3xl border-2 border-brown bg-cream p-4 shadow-2xl"
          >
            {/* Guide Header */}
            <div className="flex items-center justify-between gap-2 border-b-2 border-brown/15 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-sage animate-pulse" />
                <div>
                  <p className="font-display text-sm font-bold text-brown">
                    Semar • Pemandu Online
                  </p>
                  <p className="text-[10px] font-bold text-sage">
                    Siap memandu belajarmu
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  setGuideOpen(false);
                }}
                aria-label="Tutup pemandu Semar"
                className="cursor-pointer rounded-lg p-1 text-brown-light hover:bg-cream-dark hover:text-brown"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Live Progress Summary */}
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-brown/20 bg-sage-soft/65 px-2.5 py-1.5 text-center">
                <p className="text-[10px] font-bold text-brown-light">Provinsi</p>
                <p className="text-xs font-extrabold text-brown">
                  {visitedProvinces.length} / 38 Jelajah
                </p>
              </div>
              <div className="rounded-xl border border-brown/20 bg-golden-soft/75 px-2.5 py-1.5 text-center">
                <p className="text-[10px] font-bold text-brown-light">Aktivitas</p>
                <p className="text-xs font-extrabold text-brown">
                  {completedActivities.length} / 4 Selesai
                </p>
              </div>
            </div>

            {/* Interactive Tips Carousel */}
            <div className="mt-3 rounded-2xl border-2 border-brown/15 bg-white/85 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-terracotta">
                  Tips Halaman Ini ({(tipIndex % tips.length) + 1}/{tips.length})
                </span>
                {tips.length > 1 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        playWoodTap();
                        setTipIndex((i) => (i - 1 + tips.length) % tips.length);
                      }}
                      aria-label="Tips sebelumnya"
                      className="cursor-pointer rounded-md border border-brown/25 bg-cream p-0.5 text-brown hover:bg-golden-soft"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playWoodTap();
                        setTipIndex((i) => (i + 1) % tips.length);
                      }}
                      aria-label="Tips berikutnya"
                      className="cursor-pointer rounded-md border border-brown/25 bg-cream p-0.5 text-brown hover:bg-golden-soft"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-brown">
                {tips[tipIndex % tips.length]}
              </p>
            </div>

            {/* Guided Quick Actions */}
            <div className="mt-3 space-y-1.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-brown-light">
                Aksi Cepat Pemandu
              </p>

              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  setGuideOpen(false);
                  startTour();
                }}
                className="cursor-pointer tactile-btn flex w-full items-center gap-2 rounded-xl border-2 border-brown bg-terracotta px-3 py-2 text-left text-xs font-extrabold text-cream hover:bg-terracotta-dark"
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                Mulai Tur Jelajah Provinsi (7 Wilayah)
              </button>

              <button
                type="button"
                onClick={handleRecommendProvince}
                className="cursor-pointer flex w-full items-center gap-2 rounded-xl border border-brown/30 bg-golden-soft/80 px-3 py-2 text-left text-xs font-bold text-brown hover:bg-golden-soft"
              >
                <MapPin className="h-4 w-4 shrink-0 text-terracotta" />
                Rekomendasikan Provinsi Untukku
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    playWoodTap();
                    setGuideOpen(false);
                    setRegionDrawerOpen(true);
                  }}
                  className="cursor-pointer flex items-center justify-center gap-1.5 rounded-xl border border-brown/25 bg-white/80 px-2.5 py-1.5 text-[11px] font-bold text-brown hover:bg-golden-soft"
                >
                  <ListTree className="h-3.5 w-3.5 text-terracotta" />
                  38 Provinsi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playWoodTap();
                    setGuideOpen(false);
                    setView('activities');
                  }}
                  className="cursor-pointer flex items-center justify-center gap-1.5 rounded-xl border border-brown/25 bg-white/80 px-2.5 py-1.5 text-[11px] font-bold text-brown hover:bg-golden-soft"
                >
                  <Gamepad2 className="h-3.5 w-3.5 text-muted-blue" />
                  Kuis & Game
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Floating Semar Trigger + Dismissible Tip Bubble */}
      <div className="flex items-end gap-2">
        <button
          type="button"
          onClick={() => {
            playWoodTap();
            setGuideOpen((v) => !v);
          }}
          title="Buka Pemandu Online Semar"
          className="cursor-pointer tactile-btn relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-brown bg-golden-soft shadow-lg hover:bg-golden transition-colors"
        >
          <svg viewBox="0 0 60 60" className="h-10 w-10">
            <circle cx="30" cy="30" r="18" fill="#F2DEC2" stroke="#4A3525" strokeWidth="2.5" />
            <path d="M16,24 Q30,10 44,24" fill="#2C2017" />
            <path d="M30,12 Q37,3 41,14 Q33,17 30,12 Z" fill="#F6EFE2" stroke="#4A3525" strokeWidth="1.5" />
            <circle cx="24" cy="29" r="2" fill="#4A3525" />
            <circle cx="36" cy="29" r="2" fill="#4A3525" />
            <path
              d={
                semarState.mood === 'celebrate'
                  ? 'M23,36 Q30,44 37,36'
                  : 'M24,37 Q30,41 36,37'
              }
              fill="none"
              stroke="#C86446"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <span
            className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full border-2 border-cream bg-sage"
            title="Pemandu Online Aktif"
          />
        </button>

        {!guideOpen && !bubbleHidden && (
          <div className="flex items-start gap-2 rounded-2xl border-2 border-brown bg-cream/95 px-3 py-2 shadow-lg">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wide text-terracotta">
                  Pemandu Online • Tip {(tipIndex % tips.length) + 1}/{tips.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playWoodTap();
                    setGuideOpen(true);
                  }}
                  className="cursor-pointer inline-flex items-center gap-0.5 rounded-full border border-brown/30 bg-golden-soft px-2 py-0.5 text-[10px] font-extrabold text-brown hover:bg-golden"
                >
                  <Compass className="h-2.5 w-2.5 text-terracotta" />
                  Menu Tips
                </button>
              </div>
              <p className="mt-0.5 text-xs font-semibold leading-snug text-brown">
                {activeTip}
              </p>
              {tips.length > 1 && !semarState.customMessage && (
                <button
                  type="button"
                  onClick={() => {
                    playWoodTap();
                    setTipIndex((i) => (i + 1) % tips.length);
                  }}
                  className="cursor-pointer mt-1 text-[10px] font-extrabold text-terracotta hover:underline"
                >
                  Lihat tip selanjutnya →
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                playWoodTap();
                setBubbleHidden(true);
              }}
              aria-label="Sembunyikan balon tip"
              className="cursor-pointer shrink-0 rounded-md p-0.5 text-brown-light hover:bg-cream-dark hover:text-brown"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {!guideOpen && bubbleHidden && (
          <button
            type="button"
            onClick={() => {
              playWoodTap();
              setGuideOpen(true);
            }}
            className="cursor-pointer tactile-btn rounded-full border-2 border-brown bg-cream/95 px-3 py-1.5 text-[11px] font-extrabold text-brown shadow-md hover:bg-golden-soft"
          >
            Tanya Semar • Tips
          </button>
        )}
      </div>
    </div>
  );
}
