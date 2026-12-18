import { Volume2 } from 'lucide-react';
import { getProvinceById } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import { ProvinceIllustration } from './ProvinceIllustration';

interface LiteProvinceShowcaseProps {
  provinceId: string;
}

/**
 * Mode Ringan 2.5D Province Display (replaces the 3D turntable on the left 60% of desktop).
 * Includes clickable numbered hotspots and traditional instrument sample audio.
 */
export function LiteProvinceShowcase({ provinceId }: LiteProvinceShowcaseProps) {
  const province = getProvinceById(provinceId);
  const activeHotspotId = useAppStore((s) => s.activeHotspotId);
  const setActiveHotspot = useAppStore((s) => s.setActiveHotspot);
  const { playWoodTap, playInstrumentSample } = useAudio();

  if (!province) return null;

  const activeHotspot = province.showcase3D.hotspots.find((h) => h.id === activeHotspotId);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-4 md:p-8">
      <div className="relative w-full max-w-xl rounded-3xl tactile-card p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-brown/15 pb-3">
          <div>
            <span className="rounded-full bg-golden-soft px-2.5 py-0.5 text-[11px] font-extrabold text-brown">
              Mode Ringan 2.5D
            </span>
            <h3 className="mt-1 font-display text-lg font-bold text-brown">
              {province.content.traditionalHouse}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              playWoodTap();
              playInstrumentSample(province.regionId, province.showcase3D.ambientAudioUrl);
            }}
            className="cursor-pointer tactile-btn flex items-center gap-1.5 rounded-xl border-2 border-brown bg-terracotta px-3 py-1.5 text-xs font-extrabold text-cream hover:bg-terracotta-dark"
          >
            <Volume2 className="h-4 w-4" />
            Dengar Alat Musik
          </button>
        </div>

        {/* Illustrated miniature with numbered hotspot pins */}
        <div className="relative mx-auto mt-4 w-full max-w-md">
          <ProvinceIllustration
            modelType={province.showcase3D.modelType}
            accentColor={province.showcase3D.accentColor}
            roofColor={province.showcase3D.roofColor}
            className="h-64 w-full md:h-72"
          />

          {province.showcase3D.hotspots.map((hs, idx) => {
            const isSelected = activeHotspotId === hs.id;
            return (
              <button
                key={hs.id}
                type="button"
                onClick={() => {
                  playWoodTap();
                  setActiveHotspot(isSelected ? null : hs.id);
                }}
                style={{
                  left: `${hs.litePosition[0]}%`,
                  top: `${hs.litePosition[1]}%`,
                }}
                className={`cursor-pointer absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-brown text-xs font-extrabold shadow-md transition-transform hover:scale-110 ${
                  isSelected ? 'bg-terracotta text-cream scale-110' : 'bg-golden text-brown'
                }`}
                title={hs.title}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Hotspot fact display */}
        <div className="mt-4 min-h-[76px] rounded-2xl border-2 border-brown/20 bg-cream-dark/60 p-3.5">
          {activeHotspot ? (
            <div>
              <p className="font-display text-sm font-bold text-terracotta">
                {activeHotspot.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-brown">{activeHotspot.fact}</p>
            </div>
          ) : (
            <p className="text-xs font-semibold text-brown-light">
              Ketuk pin angka berwarna kuning keemasan di atas ilustrasi untuk membaca keunikan
              arsitektur {province.name}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
