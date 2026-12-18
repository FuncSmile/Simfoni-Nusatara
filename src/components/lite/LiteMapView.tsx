import { getProvinceById, getProvincesByRegion, getRegionById, REGIONS } from '../../data';
import { TOUR_PROVINCE_IDS } from '../../data/tourStops';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import { ArrowLeft, CheckCircle2, MapPin } from 'lucide-react';

/**
 * Interactive 2.5D SVG Diorama Map of Indonesia's 7 Region Clusters & 38 Province Pins.
 * Used automatically on low-tier GPUs or whenever the user activates Mode Ringan.
 */
export function LiteMapView() {
  const currentView = useAppStore((s) => s.currentView);
  const activeRegionId = useAppStore((s) => s.activeRegionId);
  const hoveredRegionId = useAppStore((s) => s.hoveredRegionId);
  const visitedProvinces = useAppStore((s) => s.visitedProvinces);
  const isTourActive = useAppStore((s) => s.isTourActive);
  const tourStepIndex = useAppStore((s) => s.tourStepIndex);

  const setHoveredRegion = useAppStore((s) => s.setHoveredRegion);
  const selectRegion = useAppStore((s) => s.selectRegion);
  const selectProvince = useAppStore((s) => s.selectProvince);
  const closeTour = useAppStore((s) => s.closeTour);
  const { playIslandPop, playWoodTap } = useAudio();

  const tourProvince =
    isTourActive && currentView === 'diorama'
      ? getProvinceById(TOUR_PROVINCE_IDS[tourStepIndex] ?? TOUR_PROVINCE_IDS[0]) ?? null
      : null;
  const tourRegion = tourProvince ? getRegionById(tourProvince.regionId) ?? null : null;

  const activeRegion = REGIONS.find((r) => r.id === activeRegionId) ?? null;
  const activeProvinces = activeRegion ? getProvincesByRegion(activeRegion.id) : [];

  const focusRegion = currentView === 'region' ? activeRegion : tourRegion;

  const viewBox = focusRegion
    ? `${focusRegion.liteViewBoxFocus.x} ${focusRegion.liteViewBoxFocus.y} ${focusRegion.liteViewBoxFocus.w} ${focusRegion.liteViewBoxFocus.h}`
    : '0 0 1000 440';

  return (
    <div className="fixed inset-0 z-10 flex flex-col items-center justify-center paper-surface px-3 pb-24 pt-20 md:px-6">
      <div className="relative flex w-full max-w-6xl flex-col gap-3 rounded-3xl wood-frame p-3 md:p-5">
        {/* Top bar inside diorama frame */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream/95 px-4 py-2.5 border-2 border-brown/20">
          <div className="flex items-center gap-2">
            {currentView === 'region' && activeRegion ? (
              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  selectRegion(null);
                }}
                className="cursor-pointer tactile-btn flex items-center gap-1.5 rounded-xl border-2 border-brown bg-cream px-3 py-1.5 text-xs font-extrabold text-brown hover:bg-golden-soft"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Semua Wilayah
              </button>
            ) : null}
            <div>
              <h2 className="font-display text-base font-bold text-brown md:text-lg">
                {currentView === 'region' && activeRegion
                  ? activeRegion.name
                  : 'Peta Maket 7 Wilayah Nusantara (Mode Ringan 2.5D)'}
              </h2>
              <p className="text-xs text-brown-light">
                {currentView === 'region' && activeRegion
                  ? activeRegion.description
                  : 'Ketuk salah satu klaster pulau untuk melihat pin provinsi di dalamnya.'}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-muted-blue-soft px-3 py-1 text-xs font-bold text-brown">
            {currentView === 'region' && activeRegion
              ? `${activeProvinces.length} Provinsi`
              : '7 Wilayah • 38 Provinsi'}
          </span>
        </div>

        {/* SVG Water Basin & Handcrafted Paper Archipelago */}
        <div className="relative w-full overflow-hidden rounded-2xl border-2 border-brown/40 bg-muted-blue shadow-inner">
          <svg
            viewBox={viewBox}
            className="h-[46vh] min-h-[300px] w-full transition-all duration-500 md:h-[56vh]"
            role="img"
            aria-label="Peta interaktif 7 wilayah Indonesia"
          >
            {/* Subtle water grid ripples */}
            <defs>
              <pattern id="waves" width="48" height="24" patternUnits="userSpaceOnUse">
                <path
                  d="M0 12 Q12 6 24 12 T48 12"
                  fill="none"
                  stroke="#F6EFE2"
                  strokeOpacity="0.18"
                  strokeWidth="1.5"
                />
              </pattern>
            </defs>
            <rect x="0" y="0" width="1000" height="500" fill="url(#waves)" />

            {/* 7 Region Clusters */}
            {REGIONS.map((region) => {
              const isHovered = hoveredRegionId === region.id;
              const isSelected = activeRegionId === region.id;
              return (
                <g
                  key={region.id}
                  onMouseEnter={() => {
                    if (hoveredRegionId !== region.id) {
                      playIslandPop(region.id);
                    }
                    setHoveredRegion(region.id);
                  }}
                  onMouseLeave={() => setHoveredRegion(null)}
                  onClick={() => {
                    playWoodTap();
                    playIslandPop(region.id);
                    selectRegion(region.id);
                  }}
                  className="cursor-pointer transition-transform duration-200"
                  style={{
                    transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
                  }}
                >
                  {/* Paper drop shadow */}
                  <path
                    d={region.svgPath}
                    fill="#332317"
                    fillOpacity="0.25"
                    transform="translate(2.5, 4)"
                  />
                  {/* Island cluster */}
                  <path
                    d={region.svgPath}
                    fill={isHovered || isSelected ? '#E3B23C' : region.color}
                    stroke="#F6EFE2"
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}

            {/* Region labels when on overview */}
            {currentView === 'diorama' &&
              !isTourActive &&
              REGIONS.map((region) => {
                const cx = 30 + ((region.mapCenter[0] + 8) / 16) * 940;
                const cy = 20 + ((region.mapCenter[2] + 3.2) / 6.4) * 400;
                return (
                  <g
                    key={`lbl-${region.id}`}
                    transform={`translate(${cx}, ${cy})`}
                    className="pointer-events-none"
                  >
                    <rect
                      x="-46"
                      y="-12"
                      width="92"
                      height="22"
                      rx="11"
                      fill="#F6EFE2"
                      stroke="#4A3525"
                      strokeWidth="1.8"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill="#4A3525"
                    >
                      {region.shortName}
                    </text>
                  </g>
                );
              })}

            {/* Featured Province Pin during Interactive Tour */}
            {tourProvince && (
              <g
                transform={`translate(${tourProvince.litePinPosition[0]}, ${tourProvince.litePinPosition[1]})`}
                onClick={(e) => {
                  e.stopPropagation();
                  playWoodTap();
                  closeTour();
                  selectProvince(tourProvince.id, tourProvince.regionId);
                }}
                className="cursor-pointer"
              >
                <circle cx="0" cy="0" r="14" fill="#E3B23C" fillOpacity="0.35" />
                <circle cx="0" cy="0" r="8" fill="#E3B23C" stroke="#4A3525" strokeWidth="2.4" />
                <rect
                  x="-54"
                  y="-29"
                  width="108"
                  height="18"
                  rx="9"
                  fill="#E3B23C"
                  stroke="#4A3525"
                  strokeWidth="1.5"
                />
                <text x="0" y="-16.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4A3525">
                  ★ {tourProvince.name}
                </text>
              </g>
            )}

            {/* Province Pins when zoomed into a Region */}
            {currentView === 'region' &&
              activeProvinces.map((prov) => {
                const visited = visitedProvinces.includes(prov.id);
                return (
                  <g
                    key={prov.id}
                    transform={`translate(${prov.litePinPosition[0]}, ${prov.litePinPosition[1]})`}
                    onClick={(e) => {
                      e.stopPropagation();
                      playWoodTap();
                      selectProvince(prov.id, prov.regionId);
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx="0"
                      cy="0"
                      r="8"
                      fill={visited ? '#7A9A7E' : '#E3B23C'}
                      stroke="#4A3525"
                      strokeWidth="2.2"
                    />
                    <rect
                      x="-44"
                      y="-26"
                      width="88"
                      height="16"
                      rx="8"
                      fill="#F6EFE2"
                      stroke="#4A3525"
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="-14.5"
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="800"
                      fill="#4A3525"
                    >
                      {prov.name.length > 16 ? `${prov.name.slice(0, 14)}…` : prov.name}
                    </text>
                  </g>
                );
              })}
          </svg>
        </div>

        {/* Bottom quick-access region/province pills */}
        {currentView === 'region' && activeRegion ? (
          <div className="flex flex-wrap gap-2">
            {activeProvinces.map((prov) => {
              const visited = visitedProvinces.includes(prov.id);
              return (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() => {
                    playWoodTap();
                    selectProvince(prov.id, prov.regionId);
                  }}
                  className="cursor-pointer tactile-btn flex items-center gap-1.5 rounded-xl border-2 border-brown/30 bg-cream px-3 py-1.5 text-xs font-bold text-brown hover:bg-golden-soft"
                >
                  {visited ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-sage" />
                  ) : (
                    <MapPin className="h-3.5 w-3.5 text-terracotta" />
                  )}
                  {prov.name}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((region) => (
              <button
                key={region.id}
                type="button"
                onClick={() => {
                  playWoodTap();
                  playIslandPop(region.id);
                  selectRegion(region.id);
                }}
                className="cursor-pointer tactile-btn flex items-center gap-1.5 rounded-xl border-2 border-brown/30 bg-cream px-3 py-1.5 text-xs font-bold text-brown hover:bg-golden-soft"
              >
                <span
                  className="h-3 w-3 rounded-full border border-brown"
                  style={{ backgroundColor: region.color }}
                />
                {region.shortName}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
