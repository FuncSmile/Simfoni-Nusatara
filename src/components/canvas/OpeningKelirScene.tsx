import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useSteppedAnimation } from '../../hooks/useSteppedAnimation';
import { getPaperTexture, getWoodTexture } from '../../utils/proceduralTextures';
import { SemarGuide3D } from './SemarGuide3D';

interface OpeningKelirSceneProps {
  visible: boolean;
}

/**
 * Real-time 3D Wayang Kulit Opening Stage:
 * Carved wooden gawangan frame + translucent cream kelir screen +
 * hanging brass blencong oil lamp + silhouette Semar & flanking Gunungan.
 */
export function OpeningKelirScene({ visible }: OpeningKelirSceneProps) {
  const lampLightRef = useRef<THREE.PointLight>(null);
  const lampMeshRef = useRef<THREE.Group>(null);

  const woodTex = useMemo(() => getWoodTexture('#724E35', 2), []);
  const paperTex = useMemo(() => getPaperTexture('#F6EFE2', 2), []);

  useSteppedAnimation((t) => {
    if (!visible) return;
    if (lampLightRef.current) {
      lampLightRef.current.intensity = 16 + Math.sin(t * 7) * 1.4 + Math.cos(t * 11) * 0.8;
    }
    if (lampMeshRef.current) {
      lampMeshRef.current.rotation.z = Math.sin(t * 2.2) * 0.035;
    }
  }, 12);

  if (!visible) return null;

  return (
    <group position={[0, 1.82, 6.2]}>
      {/* Carved wooden gawangan frame */}
      <mesh position={[-3.1, 1.35, 0]} castShadow>
        <boxGeometry args={[0.24, 3.6, 0.24]} />
        <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} />
      </mesh>
      <mesh position={[3.1, 1.35, 0]} castShadow>
        <boxGeometry args={[0.24, 3.6, 0.24]} />
        <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} />
      </mesh>
      <mesh position={[0, 3.15, 0]} castShadow>
        <boxGeometry args={[6.7, 0.26, 0.26]} />
        <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.84} />
      </mesh>

      {/* Terracotta & Golden decorative top crest */}
      <mesh position={[0, 3.45, 0]}>
        <coneGeometry args={[0.5, 0.42, 4]} />
        <meshStandardMaterial color="#C86446" roughness={0.85} />
      </mesh>

      {/* Banana trunk (gedebog) stage base */}
      <mesh position={[0, -0.35, 0.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 6.1, 12]} />
        <meshStandardMaterial color="#7A9A7E" roughness={0.9} />
      </mesh>

      {/* Cream cotton kelir cloth screen (opaque to hide background cleanly) */}
      <mesh position={[0, 1.4, -0.05]}>
        <planeGeometry args={[6.0, 3.2]} />
        <meshStandardMaterial
          map={paperTex}
          color="#FFFFFF"
          roughness={0.95}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Semar Wayang Silhouette */}
      <SemarGuide3D
        mode="silhouette"
        mood="happy"
        position={[0, 0.42, 0.24]}
        scale={1.08}
      />

      {/* Flanking Gunungan silhouettes cleanly inside the gawangan frame */}
      {[-1.75, 1.75].map((xPos, idx) => (
        <group key={xPos} position={[xPos, 0.72, 0.18]} rotation={[0, 0, idx === 0 ? 0.06 : -0.06]}>
          <mesh>
            <coneGeometry args={[0.52, 1.45, 4]} />
            <meshStandardMaterial color="#2C2017" roughness={0.92} />
          </mesh>
          <mesh position={[0, -0.82, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.55, 6]} />
            <meshStandardMaterial color="#2C2017" roughness={0.92} />
          </mesh>
        </group>
      ))}

      {/* Hanging Brass Blencong Oil Lamp */}
      <group ref={lampMeshRef} position={[0, 2.75, 1.15]}>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.7, 6]} />
          <meshStandardMaterial color="#4A3525" roughness={0.8} />
        </mesh>
        <mesh>
          <coneGeometry args={[0.24, 0.26, 8]} />
          <meshStandardMaterial color="#E3B23C" roughness={0.35} metalness={0.55} />
        </mesh>
        <mesh position={[0, -0.14, 0]}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshStandardMaterial color="#E3B23C" emissive="#E3B23C" emissiveIntensity={0.65} roughness={0.4} />
        </mesh>
        <pointLight
          ref={lampLightRef}
          position={[0, -0.2, 0.1]}
          color="#FFD88A"
          distance={9}
          decay={1.8}
          intensity={16}
        />
      </group>
    </group>
  );
}
