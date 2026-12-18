import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useSteppedAnimation } from '../../hooks/useSteppedAnimation';
import { getKawungTexture, getWoodTexture } from '../../utils/proceduralTextures';
import type { SemarMood } from '../../types/schema';

interface SemarGuide3DProps {
  mode?: 'silhouette' | 'craft';
  mood?: SemarMood;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}

/** Smooth wayang-cutout silhouette profile for the Opening Kelir shadow stage */
function buildSemarWayangGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  // Bottom kain skirt up to iconic round belly, chest, chin, kuncung, and back
  s.moveTo(-0.34, -0.05);
  s.quadraticCurveTo(-0.46, 0.25, -0.32, 0.55);
  s.quadraticCurveTo(-0.24, 0.72, -0.18, 0.82);
  // Head & chin facing left/right
  s.quadraticCurveTo(-0.26, 0.96, -0.18, 1.12);
  // Kuncung tuft
  s.quadraticCurveTo(-0.08, 1.32, 0.04, 1.34);
  s.quadraticCurveTo(0.01, 1.2, 0.14, 1.16);
  // Crown & back of head
  s.quadraticCurveTo(0.28, 1.04, 0.24, 0.84);
  // Back shoulder & extended waving arm
  s.quadraticCurveTo(0.42, 0.76, 0.56, 0.88);
  s.quadraticCurveTo(0.62, 0.92, 0.58, 0.8);
  s.quadraticCurveTo(0.48, 0.62, 0.34, 0.56);
  // Round back & kain hem
  s.quadraticCurveTo(0.44, 0.22, 0.32, -0.05);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

/**
 * Handcrafted 3D Paper-Craft / Wayang-Craft Semar figurine.
 * Uses quantized 12 FPS stepped animation for artisanal stop-motion feel.
 */
export function SemarGuide3D({
  mode = 'craft',
  mood = 'idle',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}: SemarGuide3DProps) {
  const rootRef = useRef<THREE.Group>(null);
  const armLeftRef = useRef<THREE.Group>(null);
  const armRightRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  const woodTex = useMemo(() => getWoodTexture('#7A563C', 1), []);
  const polengTex = useMemo(() => getKawungTexture('#F6EFE2', '#3B2B1E'), []);
  const wayangGeo = useMemo(() => buildSemarWayangGeometry(), []);

  useEffect(() => {
    return () => {
      wayangGeo.dispose();
    };
  }, [wayangGeo]);

  const isSilhouette = mode === 'silhouette';

  useSteppedAnimation((t) => {
    if (!rootRef.current) return;
    const bounceSpeed = mood === 'celebrate' ? 6 : mood === 'happy' ? 3.2 : 2;
    const bounceAmp = mood === 'celebrate' ? 0.06 : 0.025;

    rootRef.current.position.y = position[1] + Math.sin(t * bounceSpeed) * bounceAmp;

    if (isSilhouette) {
      rootRef.current.rotation.z = Math.sin(t * 2.2) * 0.035;
      return;
    }

    if (headRef.current) {
      headRef.current.rotation.z = mood === 'thinking' ? 0.14 : Math.sin(t * 1.8) * 0.06;
    }

    if (armRightRef.current) {
      armRightRef.current.rotation.z =
        mood === 'celebrate'
          ? 0.4 + Math.sin(t * 7) * 0.35
          : mood === 'happy'
            ? 0.25 + Math.sin(t * 3.5) * 0.2
            : Math.sin(t * 2) * 0.1;
    }

    if (armLeftRef.current) {
      armLeftRef.current.rotation.z =
        mood === 'celebrate'
          ? -0.35 - Math.sin(t * 7) * 0.25
          : -Math.sin(t * 2) * 0.08;
    }
  }, 12);

  if (isSilhouette) {
    return (
      <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
        {/* Carved wayang silhouette body */}
        <mesh geometry={wayangGeo} position={[0, 0.48, 0]}>
          <meshStandardMaterial color="#231811" roughness={0.92} metalness={0.02} />
        </mesh>
        {/* Short wooden gapit stick inside banana trunk */}
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[0.022, 0.026, 0.65, 8]} />
          <meshStandardMaterial color="#2E2016" roughness={0.88} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* Carved wooden wayang gapit support stick */}
      <mesh position={[0, -0.25, -0.02]} castShadow>
        <cylinderGeometry args={[0.03, 0.035, 1.05, 8]} />
        <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} metalness={0.04} />
      </mesh>

      {/* Rounded comforting belly & kain poleng wrap (paper-craft layered disk) */}
      <mesh position={[0, 0.28, 0]} scale={[1.15, 1.0, 0.42]} castShadow>
        <sphereGeometry args={[0.42, 16, 12]} />
        <meshStandardMaterial map={polengTex} color="#FFFFFF" roughness={0.88} metalness={0.02} />
      </mesh>

      {/* Golden batik waist sash */}
      <mesh position={[0, 0.44, 0.03]} scale={[1.12, 0.35, 0.45]}>
        <cylinderGeometry args={[0.38, 0.4, 0.35, 14]} />
        <meshStandardMaterial color="#E3B23C" roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Upper torso */}
      <mesh position={[0, 0.62, 0]} scale={[0.92, 0.72, 0.4]}>
        <sphereGeometry args={[0.34, 14, 10]} />
        <meshStandardMaterial color="#F2DEC2" roughness={0.85} metalness={0.02} />
      </mesh>

      {/* Left arm */}
      <group ref={armLeftRef} position={[-0.36, 0.62, 0.04]}>
        <mesh position={[-0.12, -0.14, 0]} rotation={[0, 0, -0.35]} scale={[1, 1, 0.45]}>
          <capsuleGeometry args={[0.065, 0.32, 6, 8]} />
          <meshStandardMaterial color="#F2DEC2" roughness={0.85} metalness={0.02} />
        </mesh>
      </group>

      {/* Right arm */}
      <group ref={armRightRef} position={[0.36, 0.62, 0.04]}>
        <mesh position={[0.14, 0.04, 0]} rotation={[0, 0, -1.05]} scale={[1, 1, 0.45]}>
          <capsuleGeometry args={[0.065, 0.34, 6, 8]} />
          <meshStandardMaterial color="#F2DEC2" roughness={0.85} metalness={0.02} />
        </mesh>
      </group>

      {/* Head with iconic kuncung hair tuft */}
      <group ref={headRef} position={[0, 0.96, 0.02]}>
        <mesh scale={[1, 0.95, 0.44]} castShadow>
          <sphereGeometry args={[0.25, 14, 12]} />
          <meshStandardMaterial color="#F2DEC2" roughness={0.84} metalness={0.02} />
        </mesh>

        <mesh position={[0.02, 0.24, 0.02]} rotation={[0, 0, -0.3]} scale={[0.7, 1.1, 0.45]}>
          <coneGeometry args={[0.11, 0.24, 10]} />
          <meshStandardMaterial color="#F6EFE2" roughness={0.9} />
        </mesh>

        <mesh position={[-0.04, 0.14, -0.01]} scale={[0.92, 0.6, 0.42]}>
          <sphereGeometry args={[0.22, 12, 10]} />
          <meshStandardMaterial color="#2C2017" roughness={0.92} />
        </mesh>

        <mesh position={[-0.22, -0.02, 0.03]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#C86446" roughness={0.8} />
        </mesh>

        <mesh position={[-0.075, 0.02, 0.11]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color="#3A281C" roughness={0.7} />
        </mesh>
        <mesh position={[0.085, 0.02, 0.11]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color="#3A281C" roughness={0.7} />
        </mesh>
        <mesh position={[0.01, -0.04, 0.12]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshStandardMaterial color="#E2BC96" roughness={0.82} />
        </mesh>
      </group>
    </group>
  );
}
