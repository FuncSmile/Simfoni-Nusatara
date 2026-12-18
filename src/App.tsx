import { useAppStore } from './store/useAppStore';
import { SceneManager } from './components/canvas/SceneManager';
import { Preloader } from './components/ui/Preloader';
import { Navbar } from './components/ui/Navbar';
import { DioramaHUD } from './components/ui/DioramaHUD';
import { RegionDrawer } from './components/ui/RegionDrawer';
import { ProvinceStoryPanel } from './components/ui/ProvinceStoryPanel';
import { SemarDialogueBox } from './components/ui/SemarDialogueBox';
import { AboutView } from './components/ui/AboutView';
import { SemarTourOverlay } from './components/ui/SemarTourOverlay';
import { OpeningVideoScene } from './components/ui/OpeningVideoScene';
import { LiteMapView } from './components/lite/LiteMapView';
import { EncyclopediaView } from './components/encyclopedia/EncyclopediaView';
import { ActivitiesHub } from './components/activities/ActivitiesHub';

export function App() {
  const isReady = useAppStore((s) => s.isReady);
  const appMode = useAppStore((s) => s.appMode);
  const currentView = useAppStore((s) => s.currentView);
  const activeProvinceId = useAppStore((s) => s.activeProvinceId);

  return (
    <div className="relative h-full w-full overflow-hidden bg-cream text-brown">
      {/* Persistent WebGL 3D Canvas (unmounted only when Mode Ringan 2.5D is active) */}
      <SceneManager />

      {/* Initial Preloader & GPU/Audio Gate */}
      <Preloader />

      {isReady && (
        <>
          {currentView !== 'opening' && (
            <>
              <Navbar />
              <RegionDrawer />
            </>
          )}

          {/* 3D HUD overlays (Opening Skip & Region Province Card List) */}
          <DioramaHUD />

          {/* Full-screen Video Opening (both Mode 3D & Mode Ringan) */}
          {currentView === 'opening' && <OpeningVideoScene />}

          {/* Mode Ringan 2.5D Map Views */}
          {appMode === 'lite-2d' &&
            (currentView === 'diorama' || currentView === 'region') && <LiteMapView />}

          {/* Full-screen 3D Encyclopedia Book for Province Detail */}
          {currentView === 'province' && activeProvinceId && <ProvinceStoryPanel />}

          {/* Decoupled Encyclopedia Reader */}
          {currentView === 'encyclopedia' && <EncyclopediaView />}

          {/* 4 Interactive Learning Activities */}
          {currentView === 'activities' && <ActivitiesHub />}

          {/* About / Curriculum Info */}
          {currentView === 'about' && <AboutView />}

          {/* Persistent Contextual Semar Online Guide & Interactive Spotlight Tour */}
          <SemarDialogueBox />
          <SemarTourOverlay />
        </>
      )}
    </div>
  );
}

export default App;
