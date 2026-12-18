import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Html, OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import { getProvinceById } from '../../data';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import { getWoodTexture } from '../../utils/proceduralTextures';
import { ProvinceModelFactory } from './models/ProvinceModelFactory';

interface ProvinceTurntableProps {
  provinceId: string;
}

/**
 * Showcase 3D pedestal for a single province (left 60% of split screen).
 * Features polar-angle clamped OrbitControls and clickable 3D hotspots.
 */
export function ProvinceTurntable({ provinceId }: ProvinceTurntableProps) {
  const province = getProvinceById(provinceId);
  const activeHotspotId = useAppStore((s) => s.activeHotspotId);
  const setActiveHotspot = useAppStore((s) => s.setActiveHotspot);
  const { playWoodTap, playInstrumentSample } = useAudio();

  const controlsRef = useRef<OrbitControlsImpl>(null);
  const turntableRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  const woodTex = useMemo(() => getWoodTexture('#7A563C', 2), []);

  // Reset camera & target gently whenever province changes
  useEffect(() => {
    gsap.to(camera.position, {
      x: 3.15,
      y: 2.35,
      z: 3.65,
      duration: 0.75,
      ease: 'power2.out',
    });
    if (controlsRef.current) {
      gsap.to(controlsRef.current.target, {
        x: 0,
        y: 0.78,
        z: 0,
        duration: 0.75,
        ease: 'power2.out',
      });
    }
  }, [provinceId, camera]);

  // Smoothly focus camera whenever activeHotspotId changes (from 3D pin OR 3D Encyclopedia Book)
  useEffect(() => {
    if (!controlsRef.current || !province) return;
    if (!activeHotspotId) {
      gsap.to(controlsRef.current.target, {
        x: 0,
        y: 0.85,
        z: 0,
        duration: 0.6,
        ease: 'power2.out',
      });
      return;
    }
    const hs = province.showcase3D.hotspots.find((h) => h.id === activeHotspotId);
    if (hs) {
      gsap.to(controlsRef.current.target, {
        x: hs.position[0] * 0.65,
        y: hs.position[1],
        z: hs.position[2] * 0.65,
        duration: 0.6,
        ease: 'power2.out',
      });
    }
  }, [activeHotspotId, province]);

  // Smoothly focus camera when a hotspot is clicked
  const handleHotspotClick = (hotspotId: string, _pos: [number, number, number]) => {
    playWoodTap();
    if (activeHotspotId === hotspotId) {
      setActiveHotspot(null);
      return;
    }
    setActiveHotspot(hotspotId);
    if (province) {
      playInstrumentSample(province.regionId, province.showcase3D.ambientAudioUrl);
    }
  };

  useFrame((_, delta) => {
    // Gentle idle turntable rotation when no hotspot is open
    if (turntableRef.current && !activeHotspotId) {
      turntableRef.current.rotation.y += delta * 0.14;
    }
  });

  if (!province) return null;

  return (
    <group position={[0, 0, 0]}>
      <ambientLight intensity={0.48} color="#FFF7E8" />
      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={2.4}
        maxDistance={5.6}
        minPolarAngle={0.35}
        maxPolarAngle={Math.PI / 2 - 0.08}
        target={[0, 0.78, 0]}
      />

      <group ref={turntableRef}>
        {/* Carved wooden display pedestal */}
        <mesh position={[0, -0.06, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[1.38, 1.48, 0.18, 28]} />
          <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.85} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0.04, 0]} receiveShadow>
          <cylinderGeometry args={[1.24, 1.24, 0.04, 28]} />
          <meshStandardMaterial color="#EAE0CE" roughness={0.92} />
        </mesh>

        {/* Handcrafted miniature */}
        <group scale={province.showcase3D.defaultScale} position={[0, 0.06, 0]}>
          <ProvinceModelFactory
            modelType={province.showcase3D.modelType}
            accentColor={province.showcase3D.accentColor}
            roofColor={province.showcase3D.roofColor}
          />
        </group>

        {/* 3D Interactive Hotspots */}
        {province.showcase3D.hotspots.map((hs, idx) => {
          const isOpen = activeHotspotId === hs.id;
          return (
            <Html key={hs.id} position={hs.position} center zIndexRange={[10, 0]}>
              <div className="relative flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => handleHotspotClick(hs.id, hs.position)}
                  className={`cursor-pointer flex h-7 w-7 items-center justify-center rounded-full border-2 border-brown text-xs font-extrabold shadow-md transition-transform hover:scale-110 ${
                    isOpen
                      ? 'bg-terracotta text-cream scale-110'
                      : 'bg-golden text-brown'
                  }`}
                  title={hs.title}
                >
                  {idx + 1}
                </button>
                {isOpen && (
                  <div className="mt-2 w-56 rounded-xl border-2 border-brown bg-cream p-3 text-left shadow-lg">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display text-xs font-bold text-terracotta">
                        {hs.title}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setActiveHotspot(null)}
                        className="cursor-pointer text-[11px] font-bold text-brown-light hover:text-brown"
                      >
                        ✕
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-brown">{hs.fact}</p>
                  </div>
                )}
              </div>
            </Html>
          );
        })}
      </group>
    </group>
  );
}
