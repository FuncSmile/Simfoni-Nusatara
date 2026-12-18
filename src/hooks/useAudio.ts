import { useCallback, useEffect } from 'react';
import { Howl, Howler } from 'howler';
import { useAppStore } from '../store/useAppStore';
import { soundEngine } from '../utils/soundSynth';

const howlCache = new Map<string, Howl | 'missing'>();

/**
 * Attempts to play an external MP3 via Howler if present in public/assets/audio/,
 * falling back seamlessly to the procedural Indonesian Web Audio synthesizer.
 */
function playHowlOrFallback(url: string | undefined, fallback: () => void): void {
  if (!url) {
    fallback();
    return;
  }

  const cached = howlCache.get(url);
  if (cached === 'missing') {
    fallback();
    return;
  }
  if (cached) {
    cached.play();
    return;
  }

  // Probe once without spamming errors; use procedural synth immediately on first call
  fallback();
  fetch(url, { method: 'HEAD' })
    .then((res) => {
      if (res.ok && res.headers.get('content-type')?.includes('audio')) {
        const howl = new Howl({ src: [url], volume: 0.6 });
        howlCache.set(url, howl);
      } else {
        howlCache.set(url, 'missing');
      }
    })
    .catch(() => {
      howlCache.set(url, 'missing');
    });
}

export function useAudio() {
  const audioMuted = useAppStore((s) => s.audioMuted);

  useEffect(() => {
    Howler.mute(audioMuted);
    soundEngine.setMuted(audioMuted);
  }, [audioMuted]);

  const unlockAndStartBgm = useCallback(() => {
    if (!useAppStore.getState().audioMuted) {
      soundEngine.unlock();
      soundEngine.startAmbientBgm();
    }
  }, []);

  const playWoodTap = useCallback(() => {
    if (useAppStore.getState().audioMuted) return;
    playHowlOrFallback('/assets/audio/sfx/wood-tap.mp3', () => soundEngine.playWoodTap());
  }, []);

  const playPageFlip = useCallback(() => {
    if (useAppStore.getState().audioMuted) return;
    playHowlOrFallback('/assets/audio/sfx/page-flip.mp3', () => soundEngine.playPageFlip());
  }, []);

  const playIslandPop = useCallback((regionId: string) => {
    if (useAppStore.getState().audioMuted) return;
    soundEngine.playIslandPop(regionId);
  }, []);

  const playInstrumentSample = useCallback((regionId: string, audioUrl?: string) => {
    if (useAppStore.getState().audioMuted) return;
    playHowlOrFallback(audioUrl, () => soundEngine.playInstrumentSample(regionId));
  }, []);

  const playFeedback = useCallback((isCorrect: boolean) => {
    if (useAppStore.getState().audioMuted) return;
    soundEngine.playFeedback(isCorrect);
  }, []);

  return {
    audioMuted,
    unlockAndStartBgm,
    playWoodTap,
    playPageFlip,
    playIslandPop,
    playInstrumentSample,
    playFeedback,
  };
}
