import { create } from 'zustand';
import type { RealtimeAnalysis } from '../types/ai';

type CameraFacing = 'front' | 'back';
type FlashMode = 'off' | 'on' | 'auto';

interface CameraState {
  isActive: boolean;
  facing: CameraFacing;
  flashMode: FlashMode;
  showGrid: boolean;
  showScores: boolean;
  showPoseOverlay: boolean;
  isAnalyzing: boolean;
  realtimeAnalysis: RealtimeAnalysis | null;
  capturedUri: string | null;

  setActive: (active: boolean) => void;
  toggleFacing: () => void;
  setFlashMode: (mode: FlashMode) => void;
  toggleGrid: () => void;
  toggleScores: () => void;
  togglePoseOverlay: () => void;
  setRealtimeAnalysis: (analysis: RealtimeAnalysis | null) => void;
  setCapturedUri: (uri: string | null) => void;
  setIsAnalyzing: (v: boolean) => void;
}

export const useCameraStore = create<CameraState>((set) => ({
  isActive: true,
  facing: 'back',
  flashMode: 'off',
  showGrid: true,
  showScores: true,
  showPoseOverlay: false,
  isAnalyzing: false,
  realtimeAnalysis: null,
  capturedUri: null,

  setActive: (active) => set({ isActive: active }),
  toggleFacing: () => set((s) => ({ facing: s.facing === 'front' ? 'back' : 'front' })),
  setFlashMode: (mode) => set({ flashMode: mode }),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleScores: () => set((s) => ({ showScores: !s.showScores })),
  togglePoseOverlay: () => set((s) => ({ showPoseOverlay: !s.showPoseOverlay })),
  setRealtimeAnalysis: (analysis) => set({ realtimeAnalysis: analysis }),
  setCapturedUri: (uri) => set({ capturedUri: uri }),
  setIsAnalyzing: (v) => set({ isAnalyzing: v }),
}));
