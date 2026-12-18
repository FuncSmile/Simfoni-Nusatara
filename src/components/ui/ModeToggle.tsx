import { Box, Layers } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';

export function ModeToggle() {
  const appMode = useAppStore((s) => s.appMode);
  const setAppMode = useAppStore((s) => s.setAppMode);
  const { playWoodTap } = useAudio();

  const is3D = appMode === '3d';

  return (
    <button
      type="button"
      onClick={() => {
        playWoodTap();
        setAppMode(is3D ? 'lite-2d' : '3d');
      }}
      title={is3D ? 'Beralih ke Mode Ringan 2.5D' : 'Beralih ke Mode Diorama 3D'}
      className="cursor-pointer tactile-btn flex items-center gap-1.5 rounded-xl border-2 border-brown bg-cream px-2.5 py-1.5 text-xs font-extrabold text-brown hover:bg-golden-soft"
    >
      {is3D ? (
        <>
          <Box className="h-3.5 w-3.5 text-terracotta" />
          <span className="hidden sm:inline">Mode 3D</span>
        </>
      ) : (
        <>
          <Layers className="h-3.5 w-3.5 text-muted-blue" />
          <span className="hidden sm:inline">Mode Ringan</span>
        </>
      )}
    </button>
  );
}
