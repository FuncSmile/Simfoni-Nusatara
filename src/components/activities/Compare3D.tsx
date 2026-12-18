import { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { ArrowLeft, CheckCircle2, Scale } from 'lucide-react';
import { ACTIVITIES, PROVINCES, getProvinceById } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import { ProvinceModelFactory } from '../canvas/models/ProvinceModelFactory';
import { ProvinceIllustration } from '../lite/ProvinceIllustration';
import type { Province } from '../../types/schema';

interface Compare3DProps {
  onBack: () => void;
}

function MiniaturePane({
  province,
  appMode,
}: {
  province: Province;
  appMode: '3d' | 'lite-2d';
}) {
  return (
    <div className="overflow-hidden rounded-2xl border-2 border-brown/30 bg-cream-dark/50">
      <div className="border-b border-brown/15 bg-cream px-3 py-2 text-center">
        <p className="font-display text-sm font-bold text-brown">{province.name}</p>
        <p className="text-[11px] font-bold text-terracotta">
          {province.content.traditionalHouse}
        </p>
      </div>
      <div className="h-52 w-full">
        {appMode === '3d' ? (
          <Canvas dpr={[1, 1.5]} camera={{ position: [2.1, 1.75, 2.4], fov: 42 }}>
            <color attach="background" args={['#EAE0CE']} />
            <hemisphereLight args={['#FFF7E8', '#8C735B', 1.2]} />
            <directionalLight position={[5, 8, 5]} intensity={1.35} color="#FFF1D6" />
            <OrbitControls
              enablePan={false}
              minDistance={1.9}
              maxDistance={4.0}
              minPolarAngle={0.35}
              maxPolarAngle={Math.PI / 2 - 0.08}
              target={[0, 0.8, 0]}
            />
            <mesh position={[0, -0.04, 0]}>
              <cylinderGeometry args={[1.2, 1.3, 0.12, 20]} />
              <meshStandardMaterial color="#4A3525" roughness={0.86} />
            </mesh>
            <group scale={province.showcase3D.defaultScale} position={[0, 0.02, 0]}>
              <ProvinceModelFactory
                modelType={province.showcase3D.modelType}
                accentColor={province.showcase3D.accentColor}
                roofColor={province.showcase3D.roofColor}
              />
            </group>
          </Canvas>
        ) : (
          <div className="flex h-full items-center justify-center p-2">
            <ProvinceIllustration
              modelType={province.showcase3D.modelType}
              accentColor={province.showcase3D.accentColor}
              roofColor={province.showcase3D.roofColor}
              className="h-44 w-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Activity 2: Ayo Bandingkan Keragaman Budaya!
 * Dual 3D Viewport (or Dual Lite SVG cards) with interactive similarities & differences table.
 */
export function Compare3D({ onBack }: Compare3DProps) {
  const appMode = useAppStore((s) => s.appMode);
  const markActivityCompleted = useAppStore((s) => s.markActivityCompleted);
  const setSemarMessage = useAppStore((s) => s.setSemarMessage);
  const { playWoodTap } = useAudio();

  const pairs = ACTIVITIES.comparePairs;
  const [selectedPairId, setSelectedPairId] = useState(pairs[0]?.id ?? 'custom');
  const [leftId, setLeftId] = useState(pairs[0]?.leftProvinceId ?? 'sumatera-barat');
  const [rightId, setRightId] = useState(pairs[0]?.rightProvinceId ?? 'di-yogyakarta');

  const activePair = useMemo(
    () =>
      pairs.find(
        (p) => p.leftProvinceId === leftId && p.rightProvinceId === rightId
      ) ?? null,
    [pairs, leftId, rightId]
  );

  const leftProv = getProvinceById(leftId) ?? PROVINCES[0];
  const rightProv = getProvinceById(rightId) ?? PROVINCES[1];

  const handleSelectPreset = (pairId: string) => {
    playWoodTap();
    const pair = pairs.find((p) => p.id === pairId);
    if (!pair) return;
    setSelectedPairId(pair.id);
    setLeftId(pair.leftProvinceId);
    setRightId(pair.rightProvinceId);
    markActivityCompleted('compare');
    setSemarMessage(
      `Perhatikan bentuk atap dan cara beradaptasi dengan alam antara ${getProvinceById(pair.leftProvinceId)?.name} dan ${getProvinceById(pair.rightProvinceId)?.name}!`,
      'happy'
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playWoodTap();
            onBack();
          }}
          className="cursor-pointer flex items-center gap-1.5 rounded-xl border-2 border-brown bg-cream px-3 py-1.5 text-xs font-extrabold text-brown hover:bg-golden-soft"
        >
          <ArrowLeft className="h-4 w-4" />
          Daftar Aktivitas
        </button>

        <div className="flex flex-wrap gap-1.5">
          {pairs.map((pair) => (
            <button
              key={pair.id}
              type="button"
              onClick={() => handleSelectPreset(pair.id)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                selectedPairId === pair.id
                  ? 'border-brown bg-terracotta text-cream'
                  : 'border-brown/25 bg-cream text-brown hover:bg-golden-soft'
              }`}
            >
              {pair.title}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Province Selectors */}
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-extrabold text-brown">
            Pilih Provinsi Kiri:
          </label>
          <select
            value={leftId}
            onChange={(e) => {
              playWoodTap();
              setSelectedPairId('custom');
              setLeftId(e.target.value);
              markActivityCompleted('compare');
            }}
            className="w-full rounded-xl border-2 border-brown/30 bg-white px-3 py-2 text-xs font-bold text-brown"
          >
            {PROVINCES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.content.traditionalHouse})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-extrabold text-brown">
            Pilih Provinsi Kanan:
          </label>
          <select
            value={rightId}
            onChange={(e) => {
              playWoodTap();
              setSelectedPairId('custom');
              setRightId(e.target.value);
              markActivityCompleted('compare');
            }}
            className="w-full rounded-xl border-2 border-brown/30 bg-white px-3 py-2 text-xs font-bold text-brown"
          >
            {PROVINCES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.content.traditionalHouse})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dual 3D / Lite Viewports */}
      <div className="grid gap-4 md:grid-cols-2">
        <MiniaturePane province={leftProv} appMode={appMode} />
        <MiniaturePane province={rightProv} appMode={appMode} />
      </div>

      {/* Similarities & Differences Table */}
      <div className="rounded-2xl border-2 border-brown/25 bg-white/85 p-4 md:p-5">
        <h3 className="flex items-center gap-2 font-display text-base font-bold text-terracotta">
          <Scale className="h-5 w-5" />
          Tabel Persamaan & Perbedaan Budaya
        </h3>

        {activePair && (
          <div className="mt-3 rounded-xl border border-sage bg-sage-soft/50 p-3">
            <p className="text-xs font-extrabold text-brown">Persamaan Utama:</p>
            <ul className="mt-1 space-y-1 text-xs text-brown">
              {activePair.similarities.map((sim) => (
                <li key={sim} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage" />
                  <span>{sim}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b-2 border-brown/20 bg-cream-dark/60">
                <th className="p-2.5 font-extrabold text-brown">Aspek Budaya</th>
                <th className="p-2.5 font-extrabold text-terracotta">{leftProv.name}</th>
                <th className="p-2.5 font-extrabold text-muted-blue">{rightProv.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brown/15">
              {activePair ? (
                activePair.differences.map((diff) => (
                  <tr key={diff.aspect}>
                    <td className="p-2.5 font-bold text-brown">{diff.aspect}</td>
                    <td className="p-2.5 text-brown">{diff.left}</td>
                    <td className="p-2.5 text-brown">{diff.right}</td>
                  </tr>
                ))
              ) : (
                <>
                  <tr>
                    <td className="p-2.5 font-bold text-brown">Rumah Adat</td>
                    <td className="p-2.5 text-brown">{leftProv.content.traditionalHouse}</td>
                    <td className="p-2.5 text-brown">{rightProv.content.traditionalHouse}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-brown">Pakaian Adat</td>
                    <td className="p-2.5 text-brown">{leftProv.content.traditionalClothing}</td>
                    <td className="p-2.5 text-brown">{rightProv.content.traditionalClothing}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-brown">Tarian & Musik</td>
                    <td className="p-2.5 text-brown">
                      {leftProv.content.traditionalDance} • {leftProv.content.musicalInstrument}
                    </td>
                    <td className="p-2.5 text-brown">
                      {rightProv.content.traditionalDance} • {rightProv.content.musicalInstrument}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-brown">Makanan Khas</td>
                    <td className="p-2.5 text-brown">{leftProv.content.traditionalFood}</td>
                    <td className="p-2.5 text-brown">{rightProv.content.traditionalFood}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-bold text-brown">Kearifan Lokal</td>
                    <td className="p-2.5 text-brown">{leftProv.content.localWisdom}</td>
                    <td className="p-2.5 text-brown">{rightProv.content.localWisdom}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
