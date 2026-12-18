import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, MapPin, Search, X } from 'lucide-react';
import { PROVINCES, REGIONS } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';

/**
 * Accessible text-based 7-region & 38-province explorer drawer (PRD Section 3 & 4).
 * Ensures 100% of learning content is reachable even without interacting with the 3D map.
 */
export function RegionDrawer() {
  const isOpen = useAppStore((s) => s.isRegionDrawerOpen);
  const visitedProvinces = useAppStore((s) => s.visitedProvinces);
  const activeProvinceId = useAppStore((s) => s.activeProvinceId);

  const setRegionDrawerOpen = useAppStore((s) => s.setRegionDrawerOpen);
  const selectProvince = useAppStore((s) => s.selectProvince);
  const { playWoodTap } = useAudio();

  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROVINCES.filter((p) => {
      if (selectedRegion !== 'all' && p.regionId !== selectedRegion) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.capital.toLowerCase().includes(q) ||
        p.content.traditionalHouse.toLowerCase().includes(q) ||
        p.content.traditionalFood.toLowerCase().includes(q) ||
        p.content.musicalInstrument.toLowerCase().includes(q)
      );
    });
  }, [query, selectedRegion]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="no-print fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRegionDrawerOpen(false)}
            className="fixed inset-0 bg-brown/45"
          />

          {/* Paper Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l-4 border-brown bg-cream p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b-2 border-brown/20 pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-brown">
                  Daftar Wilayah & 38 Provinsi
                </h2>
                <p className="text-xs font-semibold text-brown-light">
                  {visitedProvinces.length} dari 38 provinsi sudah dijelajahi
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  setRegionDrawerOpen(false);
                }}
                className="cursor-pointer rounded-xl border-2 border-brown bg-cream-dark p-1.5 text-brown hover:bg-golden-soft"
                aria-label="Tutup daftar provinsi"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search bar */}
            <div className="relative mt-3">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brown-light" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari provinsi, rumah adat, makanan..."
                className="w-full rounded-xl border-2 border-brown/30 bg-white/80 py-2 pl-9 pr-3 text-sm font-semibold text-brown placeholder:text-brown-light/70 focus:border-terracotta focus:outline-none"
              />
            </div>

            {/* 7 Region filter tabs */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  setSelectedRegion('all');
                }}
                className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-bold ${
                  selectedRegion === 'all'
                    ? 'border-brown bg-terracotta text-cream'
                    : 'border-brown/25 bg-cream-dark text-brown hover:bg-golden-soft'
                }`}
              >
                Semua (38)
              </button>
              {REGIONS.map((reg) => (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => {
                    playWoodTap();
                    setSelectedRegion(reg.id);
                  }}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-bold ${
                    selectedRegion === reg.id
                      ? 'border-brown bg-terracotta text-cream'
                      : 'border-brown/25 bg-cream-dark text-brown hover:bg-golden-soft'
                  }`}
                >
                  {reg.shortName}
                </button>
              ))}
            </div>

            {/* Province cards list */}
            <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-sm text-brown-light">
                  Tidak ada provinsi yang cocok dengan pencarianmu.
                </p>
              ) : (
                filtered.map((prov) => {
                  const visited = visitedProvinces.includes(prov.id);
                  const isActive = activeProvinceId === prov.id;
                  return (
                    <button
                      key={prov.id}
                      type="button"
                      onClick={() => {
                        playWoodTap();
                        selectProvince(prov.id, prov.regionId);
                      }}
                      className={`cursor-pointer flex w-full items-start justify-between gap-3 rounded-2xl border-2 p-3 text-left transition-colors ${
                        isActive
                          ? 'border-terracotta bg-golden-soft'
                          : 'border-brown/20 bg-white/60 hover:bg-golden-soft/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-terracotta shrink-0" />
                          <span className="font-display text-sm font-bold text-brown">
                            {prov.name}
                          </span>
                          <span className="text-[11px] text-brown-light">({prov.capital})</span>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-brown-light">
                          {prov.content.traditionalHouse} • {prov.content.musicalInstrument}
                        </p>
                      </div>
                      {visited && (
                        <CheckCircle2
                          className="h-5 w-5 shrink-0 text-sage"
                          aria-label="Sudah dikunjungi"
                        />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
