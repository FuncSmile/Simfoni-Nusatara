import { create } from 'zustand';
import type { AppMode, AppView, SemarMood } from '../types/schema';

const VISITED_KEY = 'simfoni_visited_provinces';
const ACTIVITIES_KEY = 'simfoni_completed_activities';
const TOUR_SEEN_KEY = 'simfoni_tour_seen';

function loadBool(key: string): boolean {
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}

function saveBool(key: string, val: boolean): void {
  try {
    localStorage.setItem(key, val ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}

function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveStringArray(key: string, items: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export interface SemarState {
  visible: boolean;
  mood: SemarMood;
  dialogueKey: string;
  customMessage: string | null;
}

export interface AppState {
  appMode: AppMode;
  gpuTier: number;
  isReady: boolean;
  currentView: AppView;
  activeRegionId: string | null;
  activeProvinceId: string | null;
  activeHotspotId: string | null;
  hoveredRegionId: string | null;
  isRegionDrawerOpen: boolean;
  semarState: SemarState;
  audioMuted: boolean;
  visitedProvinces: string[];
  completedActivities: string[];
  hasSeenTour: boolean;
  isTourActive: boolean;
  tourStepIndex: number;

  setReady: (ready: boolean) => void;
  setGpuTier: (tier: number, autoMode: AppMode) => void;
  setAppMode: (mode: AppMode) => void;
  setView: (view: AppView) => void;
  enterDiorama: () => void;
  selectRegion: (regionId: string | null) => void;
  selectProvince: (provinceId: string, regionId?: string) => void;
  setActiveHotspot: (hotspotId: string | null) => void;
  setHoveredRegion: (regionId: string | null) => void;
  setRegionDrawerOpen: (open: boolean) => void;
  setSemarState: (partial: Partial<SemarState>) => void;
  setSemarMessage: (message: string | null, mood?: SemarMood) => void;
  toggleAudio: () => void;
  setAudioMuted: (muted: boolean) => void;
  markProvinceVisited: (provinceId: string) => void;
  markActivityCompleted: (activityId: string) => void;
  startTour: () => void;
  setTourStep: (index: number) => void;
  closeTour: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  appMode: '3d',
  gpuTier: 2,
  isReady: false,
  currentView: 'opening',
  activeRegionId: null,
  activeProvinceId: null,
  activeHotspotId: null,
  hoveredRegionId: null,
  isRegionDrawerOpen: false,
  semarState: {
    visible: true,
    mood: 'idle',
    dialogueKey: 'opening',
    customMessage: null,
  },
  audioMuted: false,
  visitedProvinces: loadStringArray(VISITED_KEY),
  completedActivities: loadStringArray(ACTIVITIES_KEY),
  hasSeenTour: loadBool(TOUR_SEEN_KEY),
  isTourActive: false,
  tourStepIndex: 0,

  setReady: (ready) => set({ isReady: ready }),

  setGpuTier: (tier, autoMode) =>
    set({
      gpuTier: tier,
      appMode: autoMode,
    }),

  setAppMode: (mode) =>
    set((state) => ({
      appMode: mode,
      semarState: {
        ...state.semarState,
        mood: 'happy',
        customMessage:
          mode === 'lite-2d'
            ? 'Mode Ringan 2.5D aktif! Semua materi, ensiklopedia, dan aktivitas tetap lengkap dan lancar.'
            : 'Mode Diorama 3D aktif! Kamu bisa memutar dan menjelajahi maket Nusantara secara langsung.',
      },
    })),

  setView: (view) =>
    set((state) => ({
      currentView: view,
      activeHotspotId: view === 'province' ? state.activeHotspotId : null,
      semarState: {
        ...state.semarState,
        visible: true,
        mood: view === 'activities' ? 'happy' : 'idle',
        dialogueKey: view,
        customMessage: null,
      },
    })),

  enterDiorama: () =>
    set((state) => ({
      currentView: 'diorama',
      activeRegionId: null,
      activeProvinceId: null,
      activeHotspotId: null,
      isTourActive: !state.hasSeenTour ? true : state.isTourActive,
      tourStepIndex: !state.hasSeenTour ? 0 : state.tourStepIndex,
      semarState: {
        visible: true,
        mood: 'happy',
        dialogueKey: 'diorama',
        customMessage: null,
      },
    })),

  selectRegion: (regionId) =>
    set({
      currentView: regionId ? 'region' : 'diorama',
      activeRegionId: regionId,
      activeProvinceId: null,
      activeHotspotId: null,
      semarState: {
        visible: true,
        mood: regionId ? 'happy' : 'idle',
        dialogueKey: regionId ? 'region' : 'diorama',
        customMessage: null,
      },
    }),

  selectProvince: (provinceId, regionId) => {
    const visited = get().visitedProvinces;
    const nextVisited = visited.includes(provinceId) ? visited : [...visited, provinceId];
    if (nextVisited !== visited) {
      saveStringArray(VISITED_KEY, nextVisited);
    }
    set((state) => ({
      currentView: 'province',
      activeRegionId: regionId ?? state.activeRegionId,
      activeProvinceId: provinceId,
      activeHotspotId: null,
      isRegionDrawerOpen: false,
      visitedProvinces: nextVisited,
      semarState: {
        visible: true,
        mood: 'happy',
        dialogueKey: 'province',
        customMessage: null,
      },
    }));
  },

  setActiveHotspot: (hotspotId) => set({ activeHotspotId: hotspotId }),

  setHoveredRegion: (regionId) => set({ hoveredRegionId: regionId }),

  setRegionDrawerOpen: (open) => set({ isRegionDrawerOpen: open }),

  setSemarState: (partial) =>
    set((state) => ({
      semarState: { ...state.semarState, ...partial },
    })),

  setSemarMessage: (message, mood = 'happy') =>
    set((state) => ({
      semarState: {
        ...state.semarState,
        mood,
        customMessage: message,
      },
    })),

  toggleAudio: () => set((state) => ({ audioMuted: !state.audioMuted })),

  setAudioMuted: (muted) => set({ audioMuted: muted }),

  markProvinceVisited: (provinceId) => {
    const visited = get().visitedProvinces;
    if (visited.includes(provinceId)) return;
    const next = [...visited, provinceId];
    saveStringArray(VISITED_KEY, next);
    set({ visitedProvinces: next });
  },

  markActivityCompleted: (activityId) => {
    const completed = get().completedActivities;
    if (completed.includes(activityId)) return;
    const next = [...completed, activityId];
    saveStringArray(ACTIVITIES_KEY, next);
    set({ completedActivities: next });
  },

  startTour: () =>
    set({
      currentView: 'diorama',
      activeRegionId: null,
      activeProvinceId: null,
      activeHotspotId: null,
      isRegionDrawerOpen: false,
      isTourActive: true,
      tourStepIndex: 0,
    }),

  setTourStep: (index) => set({ tourStepIndex: index }),

  closeTour: () => {
    saveBool(TOUR_SEEN_KEY, true);
    set({
      hasSeenTour: true,
      isTourActive: false,
      tourStepIndex: 0,
    });
  },
}));
