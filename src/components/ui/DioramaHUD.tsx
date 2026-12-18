import { ArrowLeft, CheckCircle2, MapPin } from 'lucide-react';
import { getProvincesByRegion, getRegionById } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';

/**
 * 2D HUD overlay paired with the 3D SceneManager for Region Zoom-in Scene
 * (Right-side list of provinces in the zoomed cluster).
 */
export function DioramaHUD() {
  const appMode = useAppStore((s) => s.appMode);
  const currentView = useAppStore((s) => s.currentView);
  const activeRegionId = useAppStore((s) => s.activeRegionId);
  const visitedProvinces = useAppStore((s) => s.visitedProvinces);

  const selectRegion = useAppStore((s) => s.selectRegion);
  const selectProvince = useAppStore((s) => s.selectProvince);
  const { playWoodTap } = useAudio();

  if (appMode === 'lite-2d') return null;

  // Region Zoom-In Overlay (Side Province Card List + Back button)
  if (currentView === 'region' && activeRegionId) {
    const region = getRegionById(activeRegionId);
    const provinces = getProvincesByRegion(activeRegionId);
    if (!region) return null;

    return (
      <div className="pointer-events-none fixed inset-x-0 top-16 z-20 flex flex-col justify-between p-3 md:inset-y-16 md:left-auto md:right-4 md:w-80 md:p-0 md:pt-3">
        <div className="pointer-events-auto flex max-h-[65vh] flex-col rounded-2xl border-2 border-brown bg-cream/95 p-4 shadow-xl">
          <div className="flex items-center justify-between gap-2 border-b-2 border-brown/15 pb-2.5">
            <div>
              <h2 className="font-display text-lg font-bold text-brown">{region.name}</h2>
              <p className="text-[11px] font-bold text-terracotta">
                {provinces.length} Provinsi • Alat musik: {region.instrumentName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playWoodTap();
                selectRegion(null);
              }}
              className="cursor-pointer tactile-btn flex items-center gap-1 rounded-xl border-2 border-brown bg-cream-dark px-2.5 py-1.5 text-xs font-extrabold text-brown hover:bg-golden-soft"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Peta
            </button>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-brown-light">{region.description}</p>

          <div className="mt-3 flex-1 space-y-1.5 overflow-y-auto pr-1">
            {provinces.map((prov) => {
              const visited = visitedProvinces.includes(prov.id);
              return (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() => {
                    playWoodTap();
                    selectProvince(prov.id, prov.regionId);
                  }}
                  className="cursor-pointer flex w-full items-center justify-between rounded-xl border border-brown/25 bg-white/75 px-3 py-2 text-left text-xs font-bold text-brown hover:bg-golden-soft transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0" />
                    <span>{prov.name}</span>
                  </span>
                  {visited && <CheckCircle2 className="h-4 w-4 text-sage shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
