import { useEffect, useState } from 'react';
import { getGPUTier } from 'detect-gpu';
import { useAppStore } from '../store/useAppStore';

export interface DeviceCapability {
  checking: boolean;
  webglSupported: boolean;
  tier: number;
  recommendedMode: '3d' | 'lite-2d';
  gpuName: string;
}

function checkWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function useDeviceTier(): DeviceCapability {
  const setGpuTier = useAppStore((s) => s.setGpuTier);
  const [status, setStatus] = useState<DeviceCapability>({
    checking: true,
    webglSupported: true,
    tier: 2,
    recommendedMode: '3d',
    gpuName: 'Mendeteksi perangkat...',
  });

  useEffect(() => {
    let active = true;

    async function detect() {
      const webglSupported = checkWebGL();
      if (!webglSupported) {
        if (!active) return;
        setGpuTier(0, 'lite-2d');
        setStatus({
          checking: false,
          webglSupported: false,
          tier: 0,
          recommendedMode: 'lite-2d',
          gpuName: 'WebGL tidak tersedia',
        });
        return;
      }

      try {
        const result = await getGPUTier();
        if (!active) return;
        const tier = result.tier ?? 2;
        const recommendedMode = tier === 0 ? 'lite-2d' : '3d';
        setGpuTier(tier, recommendedMode);
        setStatus({
          checking: false,
          webglSupported: true,
          tier,
          recommendedMode,
          gpuName: result.gpu ?? `GPU Tier ${tier}`,
        });
      } catch {
        if (!active) return;
        setGpuTier(2, '3d');
        setStatus({
          checking: false,
          webglSupported: true,
          tier: 2,
          recommendedMode: '3d',
          gpuName: 'GPU Standar',
        });
      }
    }

    void detect();
    return () => {
      active = false;
    };
  }, [setGpuTier]);

  return status;
}
