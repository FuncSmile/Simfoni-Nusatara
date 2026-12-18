import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Quantizes Three.js animation time to 12–15 FPS so Semar's paper-craft
 * movement feels like artisanal stop-motion rather than robotic tweening.
 */
export function useSteppedAnimation(
  callback: (quantizedTime: number, stepDelta: number) => void,
  fps = 12
) {
  const accumulator = useRef(0);
  const quantizedTime = useRef(0);

  useFrame((_, delta) => {
    const step = 1 / fps;
    accumulator.current += Math.min(delta, 0.1);
    if (accumulator.current >= step) {
      const steps = Math.floor(accumulator.current / step);
      const stepDelta = steps * step;
      accumulator.current -= stepDelta;
      quantizedTime.current += stepDelta;
      callback(quantizedTime.current, stepDelta);
    }
  });
}
