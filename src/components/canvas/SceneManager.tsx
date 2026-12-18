import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import { getProvinceById, getRegionById } from '../../data';
import { TOUR_PROVINCE_IDS } from '../../data/tourStops';
import { useAppStore } from '../../store/useAppStore';
import { NusantaraDiorama } from './NusantaraDiorama';

/**
 * GSAP Google Earth Camera Rig driving smooth orbital flights across:
 * opening (Kelir) -> diorama (Indonesia Satellite Relief) -> region (Zoomed Archipelago)
 * Synchronized cleanly with damped OrbitControls so users can tilt, orbit, pan, and zoom.
 */
function CameraRig({
  controlsRef,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const currentView = useAppStore((s) => s.currentView);
  const activeRegionId = useAppStore((s) => s.activeRegionId);
  const isTourActive = useAppStore((s) => s.isTourActive);
  const tourStepIndex = useAppStore((s) => s.tourStepIndex);
  const { camera } = useThree();
  const lookTarget = useRef(new THREE.Vector3(0, -0.15, 0.25));

  useEffect(() => {
    if (currentView === 'province' || currentView === 'opening') return;

    let targetPos: [number, number, number] = [0, 10.6, 11.4];
    let targetLook: [number, number, number] = [0, -0.15, 0.25];

    if (isTourActive && currentView === 'diorama') {
      const provId = TOUR_PROVINCE_IDS[tourStepIndex] ?? TOUR_PROVINCE_IDS[0];
      const prov = getProvinceById(provId);
      if (prov) {
        const [px, , pz] = prov.mapPinPosition;
        // Frame province cleanly left-of-center so bottom-right Tour Card sits unobstructed
        targetPos = [px + 0.85, 3.6, pz + 3.4];
        targetLook = [px + 0.85, 0.12, pz];
      }
    } else if (currentView === 'region' && activeRegionId) {
      const region = getRegionById(activeRegionId);
      if (region) {
        // Offset camera target slightly east so the zoomed island cluster sits cleanly left of the right HUD panel
        targetPos = [
          region.cameraPosition[0] + 1.05,
          region.cameraPosition[1] + 0.85,
          region.cameraPosition[2] + 1.1,
        ];
        targetLook = [
          region.cameraTarget[0] + 1.05,
          region.cameraTarget[1],
          region.cameraTarget[2],
        ];
      }
    }

    gsap.to(camera.position, {
      x: targetPos[0],
      y: targetPos[1],
      z: targetPos[2],
      duration: 1.15,
      ease: 'power2.inOut',
    });

    if (controlsRef.current) {
      gsap.to(controlsRef.current.target, {
        x: targetLook[0],
        y: targetLook[1],
        z: targetLook[2],
        duration: 1.15,
        ease: 'power2.inOut',
        onUpdate: () => {
          controlsRef.current?.update();
        },
      });
    } else {
      gsap.to(lookTarget.current, {
        x: targetLook[0],
        y: targetLook[1],
        z: targetLook[2],
        duration: 1.15,
        ease: 'power2.inOut',
        onUpdate: () => {
          camera.lookAt(lookTarget.current);
        },
      });
    }
  }, [currentView, activeRegionId, isTourActive, tourStepIndex, camera, controlsRef]);

  return null;
}

export function SceneManager() {
  const appMode = useAppStore((s) => s.appMode);
  const currentView = useAppStore((s) => s.currentView);
  const gpuTier = useAppStore((s) => s.gpuTier);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  if (appMode === 'lite-2d') {
    return null;
  }

  // Pause WebGL render loop when viewing 2D/video modules (opening video, province book, encyclopedia, activities, about)
  const is2DModalView =
    currentView === 'opening' ||
    currentView === 'province' ||
    currentView === 'encyclopedia' ||
    currentView === 'activities' ||
    currentView === 'about';

  const enableShadows = gpuTier >= 2;
  const isGlobeView = currentView === 'diorama' || currentView === 'region';

  const bgColor = isGlobeView ? '#CFE0EA' : '#F6EFE2';

  return (
    <div
      className={`fixed inset-0 z-0 transition-opacity duration-300 ${
        is2DModalView ? 'pointer-events-none opacity-25' : 'opacity-100'
      }`}
    >
      <Canvas
        shadows={enableShadows}
        dpr={[1, 1.5]}
        frameloop={is2DModalView ? 'never' : 'always'}
        camera={{ position: [0, 10.6, 11.4], fov: 42, near: 0.1, far: 90 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[bgColor]} />
        <fog attach="fog" args={[bgColor, isGlobeView ? 15 : 18, isGlobeView ? 34 : 36]} />

        {/* Warm daylight sunlight for Google Earth relief & handcrafted miniatures */}
        <hemisphereLight args={['#FFF9EE', '#6A7B82', 1.2]} />
        <directionalLight
          position={[9, 11, 7]}
          intensity={1.7}
          color="#FFF1D6"
          castShadow={enableShadows}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        <CameraRig controlsRef={controlsRef} />
        <NusantaraDiorama />
        {isGlobeView && (
          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.07}
            enablePan
            panSpeed={0.7}
            minDistance={2.8}
            maxDistance={20}
            minPolarAngle={0.22}
            maxPolarAngle={Math.PI / 2 - 0.16}
          />
        )}

        {enableShadows && !isGlobeView && (
          <ContactShadows
            position={[0, -0.49, 0]}
            opacity={0.32}
            scale={22}
            blur={2.2}
            far={4}
            color="#4A3525"
          />
        )}
      </Canvas>
    </div>
  );
}
