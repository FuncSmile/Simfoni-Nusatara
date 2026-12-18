import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Compass,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';

/**
 * Full-Screen Video Opening Scene (`/assets/vidio/gemini_generated_video.mp4`).
 * Features consistent Simfoni Nusantara storybook chrome, prominent Lewati (Skip) button,
 * and seamless handoff to the 3D Nusantara Map.
 */
export function OpeningVideoScene() {
  const audioMuted = useAppStore((s) => s.audioMuted);
  const toggleAudio = useAppStore((s) => s.toggleAudio);
  const setAudioMuted = useAppStore((s) => s.setAudioMuted);
  const enterDiorama = useAppStore((s) => s.enterDiorama);

  const { playWoodTap, playIslandPop, unlockAndStartBgm } = useAudio();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasError, setHasError] = useState(false);

  const handleFinishOpening = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    playWoodTap();
    playIslandPop('jawa');
    unlockAndStartBgm();
    enterDiorama();
  }, [enterDiorama, playIslandPop, playWoodTap, unlockAndStartBgm]);

  // Sync mute state with the video element and handle browser autoplay policies cleanly
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = audioMuted;

    video.play().catch(() => {
      // If unmuted autoplay is blocked by browser policy, play muted seamlessly
      if (!video.muted) {
        video.muted = true;
        setAudioMuted(true);
        void video.play().catch(() => undefined);
      }
    });
  }, [audioMuted, setAudioMuted]);

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between overflow-hidden bg-black">
      {/* Full-Screen Opening Video */}
      <video
        ref={videoRef}
        src="/assets/vidio/gemini_generated_video.mp4"
        autoPlay
        playsInline
        preload="auto"
        muted={audioMuted}
        onEnded={handleFinishOpening}
        onError={() => setHasError(true)}
        className="absolute h-full w-full bg-top"
      />

      {/* Fallback notice if video fails to load */}
      {hasError && (
        <div className="relative z-10 m-auto max-w-md rounded-3xl border-2 border-brown bg-cream p-6 text-center shadow-2xl">
          <p className="font-display text-xl font-bold text-brown">
            Selamat Datang di Simfoni Nusantara!
          </p>
          <p className="mt-2 text-xs text-brown-light">
            Video pembuka tidak dapat diputar di perangkat ini. Yuk langsung jelajahi Peta Nusantara!
          </p>
          <button
            type="button"
            onClick={handleFinishOpening}
            className="cursor-pointer tactile-btn mt-4 inline-flex items-center gap-2 rounded-2xl border-2 border-brown bg-terracotta px-5 py-2.5 text-sm font-extrabold text-cream"
          >
            <Sparkles className="h-4 w-4" />
            Masuk ke Meja Nusantara
          </button>
        </div>
      )}

      {/* Top Scrim & Consistent Brand + Lewati (Skip) Bar */}
      <div className="relative z-10 bg-gradient-to-b from-brown/75 via-brown/35 to-transparent px-4 pb-8 pt-4 md:px-6 md:pt-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          {/* Brand Emblem Pill */}
          <div className="flex items-center gap-2.5 rounded-2xl border-2 border-brown bg-cream/95 px-3 py-1.5 shadow-md">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-brown bg-golden text-brown">
              <Compass className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <span className="block font-display text-sm font-bold text-brown">
                Simfoni Nusantara
              </span>
              <span className="hidden text-[10px] font-bold text-terracotta sm:block">
                Kisah Pembuka Nusantara
              </span>
            </div>
          </div>

          {/* Right Controls: Audio Toggle + Lewati (Skip) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playWoodTap();
                toggleAudio();
              }}
              aria-label={audioMuted ? 'Nyalakan suara video' : 'Matikan suara video'}
              className="cursor-pointer tactile-btn flex h-10 w-10 items-center justify-center rounded-full border-2 border-brown bg-cream/95 text-brown hover:bg-golden-soft"
            >
              {audioMuted ? (
                <VolumeX className="h-4 w-4 text-terracotta" />
              ) : (
                <Volume2 className="h-4 w-4 text-sage" />
              )}
            </button>

            <button
              type="button"
              onClick={handleFinishOpening}
              className="cursor-pointer tactile-btn flex items-center gap-2 rounded-full border-2 border-brown bg-cream/95 px-4 py-2 text-xs font-extrabold text-brown shadow-md hover:bg-golden-soft md:px-5 md:text-sm"
            >
              <SkipForward className="h-4 w-4 text-terracotta" />
              Lewati (Skip)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
