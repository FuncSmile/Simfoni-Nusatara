import { Volume2, VolumeX, Cpu, Sparkles } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import { useDeviceTier } from '../../hooks/useDeviceTier';
import { soundEngine } from '../../utils/soundSynth';

/**
 * Initial Preloader & Device Capability Check (PRD Section 3):
 * Detects WebGL/GPU tier, offers audio activation, and lets the student start smoothly.
 */
export function Preloader() {
  const isReady = useAppStore((s) => s.isReady);
  const setReady = useAppStore((s) => s.setReady);
  const setAudioMuted = useAppStore((s) => s.setAudioMuted);
  const { playWoodTap } = useAudio();
  const capability = useDeviceTier();

  if (isReady) return null;

  const handleStart = (withAudio: boolean) => {
    setAudioMuted(!withAudio);
    if (withAudio) {
      soundEngine.setMuted(false);
      soundEngine.unlock();
      playWoodTap();
    }
    setReady(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center paper-surface p-4">
      <div className="w-full max-w-lg rounded-3xl wood-frame p-3 md:p-4">
        <div className="rounded-2xl border-2 border-brown/25 bg-cream p-6 text-center md:p-8">
          {/* Handcrafted Wayang Emblem */}
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-brown bg-golden-soft shadow-inner">
            <svg viewBox="0 0 80 80" className="h-14 w-14">
              <circle cx="40" cy="38" r="24" fill="#F2DEC2" stroke="#4A3525" strokeWidth="3" />
              <path d="M22,30 Q40,12 58,30" fill="#2C2017" />
              <path d="M40,16 Q49,4 54,18 Q44,22 40,16 Z" fill="#F6EFE2" stroke="#4A3525" strokeWidth="2" />
              <circle cx="32" cy="37" r="2.5" fill="#4A3525" />
              <circle cx="48" cy="37" r="2.5" fill="#4A3525" />
              <path d="M33,47 Q40,53 47,47" fill="none" stroke="#C86446" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>

          <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-terracotta">
            IPAS Kelas IV SD • 38 Provinsi
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-brown">
            Simfoni Nusantara
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-brown-light">
            Ensiklopedia interaktif 3D bergaya maket kerajinan tangan untuk menjelajahi rumah adat,
            musik, tarian, dan kearifan lokal Indonesia bersama <strong>Semar</strong>.
          </p>

          {/* Device GPU detection badge */}
          <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-brown/20 bg-cream-dark/70 px-3 py-2 text-xs text-brown">
            <Cpu className="h-4 w-4 text-muted-blue shrink-0" />
            {capability.checking ? (
              <span>Memeriksa kemampuan grafis perangkat...</span>
            ) : (
              <span>
                Perangkat terdeteksi:{' '}
                <strong>
                  {capability.recommendedMode === '3d'
                    ? 'Siap Mode Diorama 3D'
                    : 'Disarankan Mode Ringan 2.5D'}
                </strong>
              </span>
            )}
          </div>

          {/* Audio activation CTA */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              disabled={capability.checking}
              onClick={() => handleStart(true)}
              className="cursor-pointer tactile-btn flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-2 border-brown bg-terracotta px-5 py-3 text-sm font-extrabold text-cream hover:bg-terracotta-dark disabled:opacity-60"
            >
              <Volume2 className="h-4 w-4 shrink-0" />
              Mulai dengan Gamelan
            </button>
            <button
              type="button"
              disabled={capability.checking}
              onClick={() => handleStart(false)}
              className="cursor-pointer tactile-btn flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-2 border-brown bg-cream px-5 py-3 text-sm font-bold text-brown hover:bg-golden-soft disabled:opacity-60"
            >
              <VolumeX className="h-4 w-4 shrink-0" />
              Tanpa Suara
            </button>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1 text-[11px] text-brown-light">
            <Sparkles className="h-3.5 w-3.5 text-golden" />
            Kamu bisa mengganti Mode 3D / Mode Ringan kapan saja dari menu atas.
          </p>
        </div>
      </div>
    </div>
  );
}
