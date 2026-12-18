import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { ArrowLeft, CheckCircle2, Eye, Lightbulb, Sparkles } from 'lucide-react';
import { ACTIVITIES, getProvinceById } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import { ProvinceModelFactory } from '../canvas/models/ProvinceModelFactory';
import { ProvinceIllustration } from '../lite/ProvinceIllustration';

interface ObserveGameProps {
  onBack: () => void;
}

/**
 * Activity 1: Ayo Mengamati Budaya Nusantara!
 * Students inspect the 3D miniature (or 2.5D Lite illustration) and tap the requested cultural feature.
 */
export function ObserveGame({ onBack }: ObserveGameProps) {
  const appMode = useAppStore((s) => s.appMode);
  const setSemarMessage = useAppStore((s) => s.setSemarMessage);
  const markActivityCompleted = useAppStore((s) => s.markActivityCompleted);
  const { playWoodTap, playFeedback } = useAudio();

  const challenges = ACTIVITIES.observeChallenges;
  const [index, setIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);
  const [score, setScore] = useState(0);

  const challenge = challenges[index];
  const province = getProvinceById(challenge?.provinceId ?? null);

  if (!challenge || !province) return null;

  const handlePickHotspot = (hotspotId: string) => {
    if (solved) return;
    if (hotspotId === challenge.targetHotspotId) {
      playFeedback(true);
      setSolved(true);
      setScore((s) => s + 1);
      setSemarMessage(challenge.praise, 'celebrate');
      if (index === challenges.length - 1) {
        markActivityCompleted('observe');
      }
    } else {
      playFeedback(false);
      setSemarMessage('Hmm, coba perhatikan ciri khas bagian lainnya ya!', 'thinking');
    }
  };

  const handleNext = () => {
    playWoodTap();
    if (index < challenges.length - 1) {
      setIndex((i) => i + 1);
      setSolved(false);
      setShowHint(false);
    } else {
      markActivityCompleted('observe');
      onBack();
    }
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

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-brown/30 bg-golden-soft px-3 py-1 text-xs font-extrabold text-brown">
            Tantangan {index + 1} / {challenges.length}
          </span>
          <span className="rounded-full border border-brown/30 bg-sage-soft px-3 py-1 text-xs font-extrabold text-brown">
            Skor: {score}
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Interactive Miniature Stage */}
        <div className="relative h-80 overflow-hidden rounded-2xl border-2 border-brown bg-cream-dark/60 lg:col-span-7 lg:h-[400px]">
          {appMode === '3d' ? (
            <Canvas dpr={[1, 1.5]} camera={{ position: [2.2, 1.85, 2.5], fov: 42 }}>
              <color attach="background" args={['#EAE0CE']} />
              <hemisphereLight args={['#FFF7E8', '#8C735B', 1.2]} />
              <directionalLight position={[5, 8, 5]} intensity={1.35} color="#FFF1D6" />
              <OrbitControls
                enablePan={false}
                minDistance={2}
                maxDistance={4.2}
                minPolarAngle={0.35}
                maxPolarAngle={Math.PI / 2 - 0.08}
                target={[0, 0.85, 0]}
              />
              <mesh position={[0, -0.05, 0]}>
                <cylinderGeometry args={[1.3, 1.4, 0.14, 24]} />
                <meshStandardMaterial color="#4A3525" roughness={0.86} />
              </mesh>
              <group scale={province.showcase3D.defaultScale} position={[0, 0.02, 0]}>
                <ProvinceModelFactory
                  modelType={province.showcase3D.modelType}
                  accentColor={province.showcase3D.accentColor}
                  roofColor={province.showcase3D.roofColor}
                />
              </group>
              {province.showcase3D.hotspots.map((hs, idx) => {
                const isTarget = solved && hs.id === challenge.targetHotspotId;
                return (
                  <Html key={hs.id} position={hs.position} center distanceFactor={5.2}>
                    <button
                      type="button"
                      onClick={() => handlePickHotspot(hs.id)}
                      className={`cursor-pointer flex h-8 w-8 items-center justify-center rounded-full border-2 border-brown text-xs font-extrabold shadow-md transition-transform hover:scale-110 ${
                        isTarget ? 'bg-sage text-cream scale-115' : 'bg-golden text-brown'
                      }`}
                      title={`Ciri ${idx + 1}`}
                    >
                      {isTarget ? '✓' : idx + 1}
                    </button>
                  </Html>
                );
              })}
            </Canvas>
          ) : (
            <div className="relative flex h-full w-full items-center justify-center p-4">
              <div className="relative w-full max-w-sm">
                <ProvinceIllustration
                  modelType={province.showcase3D.modelType}
                  accentColor={province.showcase3D.accentColor}
                  roofColor={province.showcase3D.roofColor}
                  className="h-64 w-full"
                />
                {province.showcase3D.hotspots.map((hs, idx) => {
                  const isTarget = solved && hs.id === challenge.targetHotspotId;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => handlePickHotspot(hs.id)}
                      style={{ left: `${hs.litePosition[0]}%`, top: `${hs.litePosition[1]}%` }}
                      className={`cursor-pointer absolute -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-brown text-xs font-extrabold shadow-md ${
                        isTarget ? 'bg-sage text-cream' : 'bg-golden text-brown'
                      }`}
                    >
                      {isTarget ? '✓' : idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Prompt & Clue Panel */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-brown/25 bg-white/80 p-5 lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-terracotta/15 px-3 py-1 text-xs font-extrabold text-terracotta">
              <Eye className="h-3.5 w-3.5" />
              {province.name} • {province.content.traditionalHouse}
            </span>
            <h3 className="mt-3 font-display text-lg font-bold text-brown">
              {challenge.prompt}
            </h3>

            <button
              type="button"
              onClick={() => {
                playWoodTap();
                setShowHint((v) => !v);
              }}
              className="cursor-pointer mt-3 inline-flex items-center gap-1.5 rounded-xl border border-brown/30 bg-cream px-3 py-1.5 text-xs font-bold text-brown hover:bg-golden-soft"
            >
              <Lightbulb className="h-3.5 w-3.5 text-golden" />
              {showHint ? 'Sembunyikan Petunjuk' : 'Butuh Petunjuk Semar?'}
            </button>

            {showHint && (
              <p className="mt-2 rounded-xl border border-golden bg-golden-soft/60 p-3 text-xs font-semibold text-brown">
                {challenge.hint}
              </p>
            )}

            {solved && (
              <div className="mt-4 rounded-xl border-2 border-sage bg-sage-soft p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-extrabold text-brown">
                  <CheckCircle2 className="h-4 w-4 text-sage" />
                  Hebat! Pengamatanmu Tepat!
                </p>
                <p className="mt-1 text-xs leading-relaxed text-brown">{challenge.praise}</p>
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-brown/15 pt-3">
            <button
              type="button"
              onClick={handleNext}
              disabled={!solved}
              className="cursor-pointer tactile-btn flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-brown bg-terracotta px-4 py-2.5 text-sm font-extrabold text-cream hover:bg-terracotta-dark disabled:opacity-45"
            >
              <Sparkles className="h-4 w-4" />
              {index < challenges.length - 1 ? 'Tantangan Berikutnya' : 'Selesaikan Aktivitas'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
