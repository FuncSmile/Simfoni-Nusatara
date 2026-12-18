import { useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import type { ModelArchetype } from '../../../types/schema';
import {
  getKawungTexture,
  getPaperTexture,
  getTenunTexture,
  getWoodTexture,
} from '../../../utils/proceduralTextures';

// Configure local Draco decoder path so GLB compression works offline without CDN
useGLTF.setDecoderPath('/draco/');

interface ProvinceModelFactoryProps {
  modelType: ModelArchetype;
  accentColor: string;
  roofColor: string;
}

/**
 * Handcrafted matte paper-craft & carved-wood 3D architectural miniatures
 * representing all 12 regional Nusantara housing/landmark archetypes.
 * Note: Three.js multiplies `map * color`, so textured materials keep `color="#FFFFFF"`
 * or use a neutral white grain texture to avoid dark double-multiplication.
 */
export function ProvinceModelFactory({
  modelType,
  accentColor,
  roofColor,
}: ProvinceModelFactoryProps) {
  const woodTex = useMemo(() => getWoodTexture('#7D583D', 2), []);
  const wallTex = useMemo(() => getKawungTexture('#F6EFE2', '#70503A'), []);
  const tenunTex = useMemo(() => getTenunTexture(accentColor, '#E3B23C'), [accentColor]);
  const neutralPaperTex = useMemo(() => getPaperTexture('#F8F3EA', 2), []);

  // Ensure very dark roof hex values remain visibly textured under daylight lighting
  const warmRoofColor =
    roofColor.toLowerCase() === '#3c2d23' || roofColor.toLowerCase() === '#4a3525'
      ? '#6D4E3A'
      : roofColor;

  const stiltPillars = (xs: number[], zs: number[], height = 0.45) =>
    xs.flatMap((x) =>
      zs.map((z) => (
        <mesh key={`stilt-${x}-${z}`} position={[x, height / 2, z]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, height, 8]} />
          <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} />
        </mesh>
      ))
    );

  switch (modelType) {
    case 'rumah-gadang':
      return (
        <group>
          {stiltPillars([-0.6, 0, 0.6], [-0.36, 0.36], 0.44)}
          {/* Main carved wooden body */}
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.45, 0.56, 0.88]} />
            <meshStandardMaterial map={tenunTex} color="#FFFFFF" roughness={0.85} />
          </mesh>
          {/* Decorative wooden stairs */}
          <mesh position={[0, 0.25, 0.56]} rotation={[0.45, 0, 0]} castShadow>
            <boxGeometry args={[0.28, 0.52, 0.14]} />
            <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} />
          </mesh>
          {/* Curved multi-spire Gonjong roofs */}
          <mesh position={[0, 1.13, 0]} castShadow>
            <boxGeometry args={[1.55, 0.2, 0.96]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.88} />
          </mesh>
          {[-0.68, -0.24, 0.24, 0.68].map((x, idx) => (
            <mesh
              key={x}
              position={[x, 1.44 + (idx === 0 || idx === 3 ? 0.08 : 0), 0]}
              rotation={[0, 0, x < 0 ? 0.18 : -0.18]}
              castShadow
            >
              <coneGeometry args={[0.25, 0.68, 4]} />
              <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.88} />
            </mesh>
          ))}
        </group>
      );

    case 'rumah-joglo':
      return (
        <group>
          <mesh position={[0, 0.08, 0]} receiveShadow>
            <boxGeometry args={[1.65, 0.16, 1.45]} />
            <meshStandardMaterial color="#DFD3BF" roughness={0.9} />
          </mesh>
          {stiltPillars([-0.62, -0.25, 0.25, 0.62], [-0.52, 0.52], 0.65)}
          <mesh position={[0, 0.48, -0.18]} castShadow>
            <boxGeometry args={[1.05, 0.64, 0.65]} />
            <meshStandardMaterial map={wallTex} color="#FFFFFF" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.95, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.25, 0.42, 4]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, 1.42, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.62, 0.75, 4]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.86} />
          </mesh>
        </group>
      );

    case 'gapura-bali':
      return (
        <group>
          <mesh position={[0, 0.1, 0]} receiveShadow>
            <boxGeometry args={[1.7, 0.2, 1.3]} />
            <meshStandardMaterial color="#D5C7B4" roughness={0.88} />
          </mesh>
          {[-0.42, 0.42].map((x) => (
            <group key={x} position={[x, 0.2, 0.22]}>
              <mesh position={[0, 0.45, 0]} castShadow>
                <boxGeometry args={[0.42, 0.9, 0.36]} />
                <meshStandardMaterial map={neutralPaperTex} color="#C86446" roughness={0.85} />
              </mesh>
              <mesh position={[0, 1.05, 0]} castShadow>
                <boxGeometry args={[0.3, 0.34, 0.28]} />
                <meshStandardMaterial color="#B5553A" roughness={0.86} />
              </mesh>
              <mesh position={[0, 1.34, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
                <coneGeometry args={[0.18, 0.28, 4]} />
                <meshStandardMaterial color="#E3B23C" roughness={0.78} />
              </mesh>
            </group>
          ))}
          <group position={[0, 0.2, -0.35]}>
            {stiltPillars([-0.38, 0.38], [-0.2, 0.2], 0.5)}
            <mesh position={[0, 0.72, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[0.72, 0.55, 4]} />
              <meshStandardMaterial color="#6D4E3A" roughness={0.9} />
            </mesh>
          </group>
        </group>
      );

    case 'rumah-tongkonan':
      return (
        <group>
          {stiltPillars([-0.42, 0.42], [-0.45, 0, 0.45], 0.52)}
          <mesh position={[0, 0.68, 0.66]} castShadow>
            <cylinderGeometry args={[0.05, 0.06, 1.32, 8]} />
            <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.76, 0]} castShadow>
            <boxGeometry args={[0.82, 0.48, 1.02]} />
            <meshStandardMaterial map={tenunTex} color="#FFFFFF" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.24, 0]} castShadow>
            <boxGeometry args={[1.0, 0.32, 1.2]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.5, 0.65]} rotation={[0.48, 0, 0]} castShadow>
            <coneGeometry args={[0.42, 0.65, 4]} />
            <meshStandardMaterial color={warmRoofColor} roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.5, -0.65]} rotation={[-0.48, 0, 0]} castShadow>
            <coneGeometry args={[0.42, 0.65, 4]} />
            <meshStandardMaterial color={warmRoofColor} roughness={0.88} />
          </mesh>
        </group>
      );

    case 'rumah-honai':
      return (
        <group>
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.62, 0.64, 0.72, 16]} />
            <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.34, 0.61]}>
            <boxGeometry args={[0.26, 0.38, 0.08]} />
            <meshStandardMaterial color="#4A3525" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.12, 0]} castShadow>
            <sphereGeometry args={[0.78, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.64, 0]}>
            <coneGeometry args={[0.14, 0.25, 8]} />
            <meshStandardMaterial color={accentColor} roughness={0.84} />
          </mesh>
        </group>
      );

    case 'rumah-betang':
      return (
        <group>
          {stiltPillars([-0.82, -0.3, 0.3, 0.82], [-0.36, 0.36], 0.48)}
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.9, 0.48, 0.86]} />
            <meshStandardMaterial map={tenunTex} color="#FFFFFF" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.26, 0.58]} rotation={[0.5, 0, 0]} castShadow>
            <boxGeometry args={[0.24, 0.56, 0.14]} />
            <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} />
          </mesh>
          <mesh position={[0, 1.22, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.56, 0.56, 2.02, 3]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.88} />
          </mesh>
        </group>
      );

    case 'rumah-baileo':
      return (
        <group>
          {stiltPillars([-0.68, 0, 0.68], [-0.42, 0.42], 0.45)}
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 0.12, 1.05]} />
            <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} />
          </mesh>
          {stiltPillars([-0.62, 0.62], [-0.38, 0.38], 0.98)}
          <mesh position={[0, 0.64, 0.45]}>
            <boxGeometry args={[1.4, 0.16, 0.06]} />
            <meshStandardMaterial color={accentColor} roughness={0.82} />
          </mesh>
          <mesh position={[0, 1.28, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.05, 0.72, 4]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.9} />
          </mesh>
        </group>
      );

    case 'rumah-bolon':
      return (
        <group>
          {stiltPillars([-0.55, 0.55], [-0.36, 0.36], 0.48)}
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[1.25, 0.46, 0.86]} />
            <meshStandardMaterial map={tenunTex} color="#FFFFFF" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.25, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.62, 0.62, 1.48, 3]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.62, 0]}>
            <coneGeometry args={[0.16, 0.32, 4]} />
            <meshStandardMaterial color={accentColor} roughness={0.82} />
          </mesh>
        </group>
      );

    case 'rumah-kebaya':
      return (
        <group>
          <mesh position={[0, 0.12, 0]} receiveShadow>
            <boxGeometry args={[1.68, 0.24, 1.35]} />
            <meshStandardMaterial color="#DFD3BF" roughness={0.9} />
          </mesh>
          {stiltPillars([-0.68, 0.68], [0.55], 0.72)}
          <mesh position={[0, 0.55, -0.15]} castShadow>
            <boxGeometry args={[1.45, 0.64, 0.82]} />
            <meshStandardMaterial map={wallTex} color="#FFFFFF" roughness={0.86} />
          </mesh>
          <mesh position={[0, 1.12, 0.05]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.15, 0.58, 4]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.84, 0.64]}>
            <boxGeometry args={[1.55, 0.1, 0.06]} />
            <meshStandardMaterial color={accentColor} roughness={0.8} />
          </mesh>
        </group>
      );

    case 'rumah-mbaru-niang':
      return (
        <group>
          <mesh position={[0, 0.14, 0]} receiveShadow>
            <cylinderGeometry args={[0.78, 0.82, 0.24, 16]} />
            <meshStandardMaterial color="#D5C7B4" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.62, 0.62, 0.46, 14]} />
            <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} />
          </mesh>
          <mesh position={[0, 1.12, 0]} castShadow>
            <coneGeometry args={[0.76, 1.28, 16]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.78, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.2, 8]} />
            <meshStandardMaterial color={accentColor} roughness={0.82} />
          </mesh>
        </group>
      );

    case 'rumah-aceh':
      return (
        <group>
          {stiltPillars([-0.6, 0, 0.6], [-0.36, 0.36], 0.48)}
          <mesh position={[0, 0.74, 0]} castShadow>
            <boxGeometry args={[1.4, 0.48, 0.86]} />
            <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.28, 0.56]} rotation={[0.45, 0, 0]} castShadow>
            <boxGeometry args={[0.26, 0.52, 0.12]} />
            <meshStandardMaterial map={woodTex} color="#FFFFFF" roughness={0.86} />
          </mesh>
          <mesh position={[0, 1.24, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.58, 0.58, 1.52, 3]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.88} />
          </mesh>
          <mesh position={[0, 1.2, 0.48]}>
            <coneGeometry args={[0.32, 0.42, 3]} />
            <meshStandardMaterial color={accentColor} roughness={0.82} />
          </mesh>
        </group>
      );

    case 'rumah-limas':
    default:
      return (
        <group>
          {stiltPillars([-0.62, 0, 0.62], [-0.38, 0.38], 0.46)}
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[1.45, 0.48, 0.92]} />
            <meshStandardMaterial map={tenunTex} color="#FFFFFF" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.15, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.05, 0.52, 4]} />
            <meshStandardMaterial map={neutralPaperTex} color={warmRoofColor} roughness={0.86} />
          </mesh>
          <mesh position={[0, 1.48, 0]}>
            <boxGeometry args={[0.42, 0.14, 0.12]} />
            <meshStandardMaterial color={accentColor} roughness={0.78} />
          </mesh>
        </group>
      );
  }
}
