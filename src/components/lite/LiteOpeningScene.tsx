import { motion } from 'framer-motion';
import { Sparkles, SkipForward } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';

/**
 * Mode Ringan 2.5D Opening Stage:
 * Paper-craft shadow puppet kelir screen with blencong glow and Semar silhouette.
 */
export function LiteOpeningScene() {
  const enterDiorama = useAppStore((s) => s.enterDiorama);
  const { playWoodTap, playIslandPop } = useAudio();

  const handleEnter = () => {
    playWoodTap();
    playIslandPop('jawa');
    enterDiorama();
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center paper-surface p-4 pt-20">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl wood-frame p-4 md:p-6">
        {/* Cream cotton kelir stage */}
        <div className="relative flex min-h-[380px] flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-brown/30 bg-cream px-6 py-8 text-center">
          {/* Skip button cleanly inside inner card */}
          <button
            type="button"
            onClick={handleEnter}
            className="cursor-pointer tactile-btn absolute right-4 top-4 z-20 flex items-center gap-1.5 rounded-full border-2 border-brown bg-cream px-3.5 py-1.5 text-xs font-extrabold text-brown hover:bg-golden-soft"
          >
            <SkipForward className="h-3.5 w-3.5" />
            Lewati (Skip)
          </button>
          {/* Blencong warm halo */}
          <motion.div
            animate={{ scale: [1, 1.06, 1], opacity: [0.55, 0.72, 0.55] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute top-4 h-56 w-56 rounded-full bg-golden/35 blur-2xl"
          />

          {/* Wayang Kelir SVG */}
          <svg viewBox="0 0 360 190" className="relative z-10 h-44 w-full max-w-sm">
            {/* Flanking Gunungan */}
            <path d="M35,165 L68,55 L100,165 Z" fill="#4A3525" opacity="0.82" />
            <path d="M260,165 L292,55 L325,165 Z" fill="#4A3525" opacity="0.82" />
            {/* Blencong lamp */}
            <line x1="180" y1="0" x2="180" y2="24" stroke="#4A3525" strokeWidth="3" />
            <polygon points="164,24 196,24 186,38 174,38" fill="#E3B23C" stroke="#4A3525" strokeWidth="2" />
            <circle cx="180" cy="43" r="6" fill="#E3B23C" />
            {/* Semar paper-craft figure */}
            <g transform="translate(180, 122)">
              <rect x="-3" y="25" width="6" height="44" fill="#4A3525" />
              <ellipse cx="0" cy="8" rx="34" ry="26" fill="#2E2219" />
              <path d="M-30,6 Q0,-2 30,6" stroke="#E3B23C" strokeWidth="6" fill="none" />
              <circle cx="0" cy="-24" r="20" fill="#2E2219" />
              <path d="M2,-42 Q12,-56 18,-40 Q8,-34 2,-42 Z" fill="#F6EFE2" stroke="#2E2219" strokeWidth="2" />
            </g>
            {/* Gedebog banana trunk */}
            <rect x="20" y="164" width="320" height="14" rx="7" fill="#7A9A7E" stroke="#4A3525" strokeWidth="2" />
          </svg>

          <p className="relative z-10 mt-2 text-xs font-extrabold uppercase tracking-wider text-terracotta">
            Mode Ringan 2.5D • Layar Kelir Nusantara
          </p>
          <h1 className="relative z-10 mt-1 font-display text-2xl font-bold text-brown md:text-3xl">
            Selamat Datang di Simfoni Nusantara
          </h1>
          <p className="relative z-10 mt-2 max-w-lg text-sm leading-relaxed text-brown-light">
            Bersama Semar, mari menjelajahi kekayaan rumah adat, pakaian tradisional, tarian,
            alat musik, dan kearifan lokal dari 38 provinsi Indonesia.
          </p>

          <button
            type="button"
            onClick={handleEnter}
            className="cursor-pointer tactile-btn relative z-10 mt-6 flex items-center gap-2 rounded-2xl border-2 border-brown bg-terracotta px-6 py-3 text-base font-extrabold text-cream hover:bg-terracotta-dark"
          >
            <Sparkles className="h-5 w-5" />
            Buka Peta Nusantara
          </button>
        </div>
      </div>
    </div>
  );
}
