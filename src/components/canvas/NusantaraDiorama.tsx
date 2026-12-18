import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { REGIONS, PROVINCES, getProvinceById, getProvincesByRegion, getRegionById } from '../../data';
import { TOUR_PROVINCE_IDS } from '../../data/tourStops';
import { useAppStore } from '../../store/useAppStore';
import { useAudio } from '../../hooks/useAudio';
import {
  getGlobeCurveY,
  getIndonesiaTerrain,
} from '../../utils/indonesiaTerrainBuilder';
import type { Region } from '../../types/schema';

/** Soft procedural cloud wisp texture for atmospheric Google Earth depth */
function createCloudTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 128);

  const puffs = [
    [95, 68, 42],
    [132, 56, 48],
    [168, 68, 38],
    [118, 76, 36],
  ];
  for (const [x, y, r] of puffs) {
    const grad = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
    grad.addColorStop(0, 'rgba(255, 252, 246, 0.72)');
    grad.addColorStop(1, 'rgba(255, 252, 246, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function AtmosphericClouds() {
  const groupRef = useRef<THREE.Group>(null);
  const cloudTex = useMemo(() => createCloudTexture(), []);

  const clouds = useMemo(
    () => [
      { pos: [-5.4, 1.15, -1.2] as [number, number, number], scale: [2.4, 1.2] as [number, number] },
      { pos: [-1.6, 1.28, -0.5] as [number, number, number], scale: [2.8, 1.3] as [number, number] },
      { pos: [1.9, 1.22, 0.8] as [number, number, number], scale: [2.5, 1.2] as [number, number] },
      { pos: [5.2, 1.35, -0.4] as [number, number, number], scale: [2.9, 1.4] as [number, number] },
      { pos: [-3.2, 1.18, 1.9] as [number, number, number], scale: [2.2, 1.1] as [number, number] },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const base = clouds[idx];
      if (!base) return;
      child.position.x = base.pos[0] + Math.sin(t * 0.08 + idx * 1.4) * 0.45;
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, idx) => (
        <mesh
          key={idx}
          position={c.pos}
          rotation={[-Math.PI / 2, 0, idx * 0.4]}
        >
          <planeGeometry args={c.scale} />
          <meshBasicMaterial
            map={cloudTex}
            transparent
            opacity={0.28}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function RegionContourHighlight({
  region,
  color,
}: {
  region: Region;
  color: string;
}) {
  const terrain = useMemo(() => getIndonesiaTerrain(), []);
  const lineGeometries = useMemo(
    () => terrain.buildRegionContourGeometries(region),
    [terrain, region]
  );

  useEffect(() => {
    return () => {
      lineGeometries.forEach((g) => g.dispose());
    };
  }, [lineGeometries]);

  const lineObjects = useMemo(
    () =>
      lineGeometries.map(
        (geo) =>
          new THREE.Line(
            geo,
            new THREE.LineBasicMaterial({
              color,
              transparent: true,
              opacity: 0.92,
            })
          )
      ),
    [lineGeometries, color]
  );

  useEffect(() => {
    return () => {
      lineObjects.forEach((l) => (l.material as THREE.Material).dispose());
    };
  }, [lineObjects]);

  return (
    <group>
      {lineObjects.map((lineObj, i) => (
        <primitive key={`${region.id}-line-${i}`} object={lineObj} />
      ))}
    </group>
  );
}

interface FloatingMedallionProps {
  position: [number, number, number];
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}

function FloatingMedallion({ position, label, onClick, children }: FloatingMedallionProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={[position[0], position[1] + (hovered ? 0.08 : 0), position[2]]}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {children}
      {hovered && (
        <Html position={[0, 0.75, 0]} center distanceFactor={11} style={{ pointerEvents: 'none' }}>
          <div className="rounded-lg border-2 border-brown bg-cream px-2.5 py-1 text-xs font-bold text-brown shadow whitespace-nowrap">
            {label}
          </div>
        </Html>
      )}
    </group>
  );
}

/**
 * Curved 3D Google Earth–style relief map of Indonesia ONLY:
 * - Natural Earth ISO 360 coastlines + real Indonesian mountain spines
 * - 2048x1024 bathymetric ocean + rainforest/alpine satellite texture
 * - 1024x512 tangent normal map for crisp sunlight relief shading
 * - Elliptical soft-horizon fade (no boxy workbench or rectangular edges)
 */
export function NusantaraDiorama() {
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
  const setView = useAppStore((s) => s.setView);

  const { playIslandPop, playWoodTap } = useAudio();
  const terrain = useMemo(() => getIndonesiaTerrain(), []);

  const visiblePins = useMemo(() => {
    if (currentView !== 'region' || !activeRegionId) return [];
    return PROVINCES.filter((p) => p.regionId === activeRegionId);
  }, [currentView, activeRegionId]);

  const hoveredRegion = useMemo(
    () => REGIONS.find((r) => r.id === hoveredRegionId) ?? null,
    [hoveredRegionId]
  );
  const activeRegion = useMemo(
    () => REGIONS.find((r) => r.id === activeRegionId) ?? null,
    [activeRegionId]
  );

  const tourProvince = useMemo(() => {
    if (!isTourActive || currentView !== 'diorama') return null;
    const id = TOUR_PROVINCE_IDS[tourStepIndex] ?? TOUR_PROVINCE_IDS[0];
    return getProvinceById(id) ?? null;
  }, [isTourActive, currentView, tourStepIndex]);

  const tourRegion = useMemo(
    () => (tourProvince ? getRegionById(tourProvince.regionId) ?? null : null),
    [tourProvince]
  );

  const handleTerrainPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (currentView === 'opening') return;
    if (!e.uv) return;
    const hitRegion = terrain.lookupRegionAtUV(e.uv.x, e.uv.y);
    if (hitRegion) {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
      if (hitRegion.id !== hoveredRegionId) {
        playIslandPop(hitRegion.id);
        setHoveredRegion(hitRegion.id);
      }
    } else if (hoveredRegionId !== null) {
      document.body.style.cursor = 'auto';
      setHoveredRegion(null);
    }
  };

  const handleTerrainPointerOut = () => {
    document.body.style.cursor = 'auto';
    if (hoveredRegionId !== null) {
      setHoveredRegion(null);
    }
  };

  const handleTerrainClick = (e: ThreeEvent<MouseEvent>) => {
    if (currentView === 'opening') return;
    if (!e.uv) return;
    const hitRegion = terrain.lookupRegionAtUV(e.uv.x, e.uv.y);
    if (hitRegion) {
      e.stopPropagation();
      playWoodTap();
      playIslandPop(hitRegion.id);
      selectRegion(hitRegion.id);
    }
  };

  return (
    <group position={[0, 0, 0]}>
      {/* Curved 3D Google Earth Relief Mesh (Indonesia Only) */}
      <mesh
        geometry={terrain.geometry}
        receiveShadow
        castShadow
        onPointerMove={handleTerrainPointerMove}
        onPointerOut={handleTerrainPointerOut}
        onClick={handleTerrainClick}
      >
        <meshStandardMaterial
          map={terrain.satelliteTexture}
          normalMap={terrain.normalTexture}
          normalScale={new THREE.Vector2(1.25, 1.25)}
          roughness={0.86}
          metalness={0.04}
          transparent
        />
      </mesh>

      {/* Subtle drifting atmospheric clouds */}
      <AtmosphericClouds />

      {/* Coastal highlight contour for hovered region */}
      {hoveredRegion && hoveredRegion.id !== activeRegionId && !tourRegion && (
        <RegionContourHighlight region={hoveredRegion} color="#E3B23C" />
      )}

      {/* Coastal highlight contour for active zoomed region or featured tour region */}
      {(activeRegion || tourRegion) && (
        <RegionContourHighlight
          region={(activeRegion ?? tourRegion)!}
          color={tourRegion ? '#E3B23C' : '#F6EFE2'}
        />
      )}

      {/* Hover Tooltip above the real terrain surface */}
      {hoveredRegion && hoveredRegion.id !== activeRegionId && currentView === 'diorama' && !isTourActive && (
        <Html
          position={terrain.sampleSurfacePosition(
            hoveredRegion.mapCenter[0],
            hoveredRegion.mapCenter[2],
            0.55
          )}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="rounded-xl border-2 border-brown bg-cream/95 px-3 py-1.5 shadow-lg whitespace-nowrap">
            <p className="font-display text-xs font-bold text-brown">{hoveredRegion.name}</p>
            <p className="text-[11px] font-bold text-terracotta">
              {getProvincesByRegion(hoveredRegion.id).length} Provinsi • Klik untuk terbang masuk
            </p>
          </div>
        </Html>
      )}

      {/* Subtle region pill markers on overview so students can spot all 7 regions easily */}
      {currentView === 'diorama' &&
        !isTourActive &&
        REGIONS.map((region) => {
          const isHov = hoveredRegionId === region.id;
          const pos = terrain.sampleSurfacePosition(
            region.mapCenter[0],
            region.mapCenter[2],
            0.22
          );
          return (
            <Html key={`badge-${region.id}`} position={pos} center zIndexRange={[10, 0]}>
              <button
                type="button"
                onMouseEnter={() => {
                  if (hoveredRegionId !== region.id) playIslandPop(region.id);
                  setHoveredRegion(region.id);
                }}
                onMouseLeave={() => setHoveredRegion(null)}
                onClick={() => {
                  playWoodTap();
                  playIslandPop(region.id);
                  selectRegion(region.id);
                }}
                className={`cursor-pointer rounded-full border-2 border-brown px-2.5 py-0.5 text-[11px] font-extrabold shadow transition-transform hover:scale-110 whitespace-nowrap ${
                  isHov
                    ? 'bg-golden text-brown scale-110'
                    : 'bg-cream/90 text-brown'
                }`}
              >
                {region.shortName}
              </button>
            </Html>
          );
        })}

      {/* Featured Province Spotlight Pin during Interactive Province Tour */}
      {tourProvince && (
        <group
          position={terrain.sampleSurfacePosition(
            tourProvince.mapPinPosition[0],
            tourProvince.mapPinPosition[2],
            0.03
          )}
          onClick={(e) => {
            e.stopPropagation();
            playWoodTap();
            closeTour();
            selectProvince(tourProvince.id, tourProvince.regionId);
          }}
        >
          <mesh position={[0, 0.19, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.01, 0.38, 8]} />
            <meshStandardMaterial color="#4A3525" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.42, 0]} castShadow>
            <sphereGeometry args={[0.125, 16, 14]} />
            <meshStandardMaterial color="#E3B23C" roughness={0.45} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.14, 0.22, 24]} />
            <meshBasicMaterial color="#E3B23C" side={THREE.DoubleSide} />
          </mesh>
          <Html position={[0, 0.62, 0]} center zIndexRange={[15, 0]}>
            <button
              type="button"
              onClick={() => {
                playWoodTap();
                closeTour();
                selectProvince(tourProvince.id, tourProvince.regionId);
              }}
              className="cursor-pointer rounded-full border-2 border-brown bg-golden px-3 py-1 text-xs font-extrabold text-brown shadow-lg hover:bg-golden-soft whitespace-nowrap"
            >
              ★ {tourProvince.name}
            </button>
          </Html>
        </group>
      )}

      {/* Google Earth–style 3D Province Pins perched on mountain/island relief when zoomed in */}
      {visiblePins.map((prov) => {
        const isVisited = visitedProvinces.includes(prov.id);
        const pinPos = terrain.sampleSurfacePosition(
          prov.mapPinPosition[0],
          prov.mapPinPosition[2],
          0.02
        );
        return (
          <group
            key={prov.id}
            position={pinPos}
            onClick={(e) => {
              e.stopPropagation();
              playWoodTap();
              selectProvince(prov.id, prov.regionId);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              document.body.style.cursor = 'auto';
            }}
          >
            {/* Sleek pin needle */}
            <mesh position={[0, 0.14, 0]} castShadow>
              <cylinderGeometry args={[0.014, 0.008, 0.28, 8]} />
              <meshStandardMaterial color="#4A3525" roughness={0.75} />
            </mesh>
            {/* Teardrop / sphere map marker head (Golden Yellow unvisited, Sage Green visited) */}
            <mesh position={[0, 0.3, 0]} castShadow>
              <sphereGeometry args={[0.085, 14, 12]} />
              <meshStandardMaterial
                color={isVisited ? '#7A9A7E' : '#E3B23C'}
                roughness={0.55}
                metalness={0.12}
              />
            </mesh>
            <mesh position={[0, 0.3, 0]}>
              <sphereGeometry args={[0.04, 10, 10]} />
              <meshStandardMaterial color="#F6EFE2" roughness={0.8} />
            </mesh>

            <Html position={[0, 0.45, 0]} center zIndexRange={[10, 0]}>
              <button
                type="button"
                onClick={() => {
                  playWoodTap();
                  selectProvince(prov.id, prov.regionId);
                }}
                className="cursor-pointer rounded-full border-2 border-brown bg-cream/95 px-2.5 py-0.5 text-[11px] font-bold text-brown shadow hover:bg-golden-soft transition-colors whitespace-nowrap"
              >
                {isVisited ? '✓ ' : ''}
                {prov.name}
              </button>
            </Html>
          </group>
        );
      })}

      {/* Floating Circular Map Medallions along the southern Indian Ocean rim */}
      <FloatingMedallion
        position={[-5.6, getGlobeCurveY(-5.6, 2.75) + 0.08, 2.75]}
        label="Buka Ensiklopedia"
        onClick={() => {
          playWoodTap();
          setView('encyclopedia');
        }}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.42, 0.45, 0.08, 24]} />
          <meshStandardMaterial color="#C86446" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.04, 24]} />
          <meshStandardMaterial color="#F6EFE2" roughness={0.88} />
        </mesh>
      </FloatingMedallion>

      <FloatingMedallion
        position={[4.6, getGlobeCurveY(4.6, 2.75) + 0.08, 2.75]}
        label="Mainkan Aktivitas"
        onClick={() => {
          playWoodTap();
          setView('activities');
        }}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.38, 0.4, 0.14, 20]} />
          <meshStandardMaterial color="#E3B23C" roughness={0.68} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.1, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#C86446" roughness={0.75} />
        </mesh>
      </FloatingMedallion>

      <FloatingMedallion
        position={[5.85, getGlobeCurveY(5.85, 2.65) + 0.08, 2.65]}
        label="Tentang Simfoni Nusantara"
        onClick={() => {
          playWoodTap();
          setView('about');
        }}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.34, 0.36, 0.08, 24]} />
          <meshStandardMaterial color="#E3B23C" roughness={0.38} metalness={0.52} />
        </mesh>
        <mesh position={[0, 0.05, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.02, 24]} />
          <meshStandardMaterial color="#F6EFE2" roughness={0.88} />
        </mesh>
      </FloatingMedallion>
    </group>
  );
}
