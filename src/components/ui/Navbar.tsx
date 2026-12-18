import {
  BookOpen,
  Compass,
  Gamepad2,
  Info,
  ListTree,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import { ModeToggle } from './ModeToggle';

export function Navbar() {
  const currentView = useAppStore((s) => s.currentView);
  const visitedProvinces = useAppStore((s) => s.visitedProvinces);
  const audioMuted = useAppStore((s) => s.audioMuted);
  const enterDiorama = useAppStore((s) => s.enterDiorama);
  const setView = useAppStore((s) => s.setView);
  const setRegionDrawerOpen = useAppStore((s) => s.setRegionDrawerOpen);
  const toggleAudio = useAppStore((s) => s.toggleAudio);

  const { playWoodTap, unlockAndStartBgm } = useAudio();

  const navBtnClass = (active: boolean) =>
    `cursor-pointer flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-colors ${
      active
        ? 'border-brown bg-terracotta text-cream'
        : 'border-brown/25 bg-cream text-brown hover:bg-golden-soft'
    }`;

  return (
    <header className="no-print fixed left-0 right-0 top-0 z-30 flex h-14 items-center border-b-2 border-brown bg-cream/95 px-3 shadow-sm md:px-5">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2">
        {/* Brand emblem */}
        <button
          type="button"
          onClick={() => {
            playWoodTap();
            enterDiorama();
          }}
          className="cursor-pointer flex items-center gap-2 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-brown bg-golden text-brown shadow-sm">
            <Compass className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block font-display text-sm font-bold text-brown md:text-base">
              Simfoni Nusantara
            </span>
            <span className="hidden text-[10px] font-bold text-brown-light sm:block">
              Ensiklopedia Budaya 38 Provinsi
            </span>
          </div>
        </button>

        {/* Main navigation */}
        <nav className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          <button
            type="button"
            data-tour="nav-map"
            onClick={() => {
              playWoodTap();
              enterDiorama();
            }}
            className={navBtnClass(currentView === 'diorama' || currentView === 'region')}
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Meja Nusantara</span>
          </button>

          <button
            type="button"
            data-tour="nav-provinces"
            onClick={() => {
              playWoodTap();
              setRegionDrawerOpen(true);
            }}
            className={navBtnClass(false)}
          >
            <ListTree className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">38 Provinsi</span>
          </button>

          <button
            type="button"
            data-tour="nav-encyclopedia"
            onClick={() => {
              playWoodTap();
              setView('encyclopedia');
            }}
            className={navBtnClass(currentView === 'encyclopedia')}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Ensiklopedia</span>
          </button>

          <button
            type="button"
            data-tour="nav-activities"
            onClick={() => {
              playWoodTap();
              setView('activities');
            }}
            className={navBtnClass(currentView === 'activities')}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Aktivitas</span>
          </button>

          <button
            type="button"
            aria-label="Tentang Simfoni Nusantara"
            onClick={() => {
              playWoodTap();
              setView('about');
            }}
            className={navBtnClass(currentView === 'about')}
          >
            <Info className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Tentang</span>
          </button>
        </nav>

        {/* Right utility controls: Progress, Audio, ModeToggle */}
        <div className="flex items-center gap-1.5">
          <span
            className="hidden items-center gap-1 rounded-xl border-2 border-brown/25 bg-sage-soft px-2.5 py-1.5 text-xs font-extrabold text-brown xl:flex"
            title="Jumlah provinsi yang sudah kamu kunjungi"
          >
            {visitedProvinces.length}/38 Jelajah
          </span>

          <button
            type="button"
            data-tour="nav-audio"
            onClick={() => {
              const nextMuted = !audioMuted;
              toggleAudio();
              if (!nextMuted) {
                setTimeout(() => {
                  unlockAndStartBgm();
                }, 20);
              }
            }}
            aria-label={audioMuted ? 'Nyalakan suara' : 'Matikan suara'}
            className="cursor-pointer tactile-btn flex h-8 w-8 items-center justify-center rounded-xl border-2 border-brown bg-cream text-brown hover:bg-golden-soft"
          >
            {audioMuted ? (
              <VolumeX className="h-4 w-4 text-terracotta" />
            ) : (
              <Volume2 className="h-4 w-4 text-sage" />
            )}
          </button>

          <div data-tour="nav-mode">
            <ModeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
