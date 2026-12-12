import { create } from 'zustand';
import type { Photo, EditSettings } from '../types/photo';
import type { AnalysisResult } from '../types/ai';
import { DEFAULT_EDIT_SETTINGS } from '../types/photo';

interface PhotoState {
  photos: Photo[];
  currentPhoto: Photo | null;
  editSettings: EditSettings;
  isEditing: boolean;

  addPhoto: (photo: Photo) => void;
  setCurrentPhoto: (photo: Photo | null) => void;
  updatePhotoAnalysis: (id: string, analysis: AnalysisResult) => void;
  updatePhotoEditedUri: (id: string, uri: string) => void;
  removePhoto: (id: string) => void;
  setPhotos: (photos: Photo[]) => void;

  setEditSettings: (settings: Partial<EditSettings>) => void;
  resetEditSettings: () => void;
  setIsEditing: (v: boolean) => void;
}

export const usePhotoStore = create<PhotoState>((set) => ({
  photos: [],
  currentPhoto: null,
  editSettings: { ...DEFAULT_EDIT_SETTINGS },
  isEditing: false,

  addPhoto: (photo) => set((s) => ({ photos: [photo, ...s.photos] })),

  setCurrentPhoto: (photo) => set({ currentPhoto: photo, editSettings: photo?.editSettings ?? { ...DEFAULT_EDIT_SETTINGS } }),

  updatePhotoAnalysis: (id, analysis) =>
    set((s) => ({
      photos: s.photos.map((p) => (p.id === id ? { ...p, analysis, status: 'analyzed' } : p)),
      currentPhoto: s.currentPhoto?.id === id ? { ...s.currentPhoto, analysis, status: 'analyzed' } : s.currentPhoto,
    })),

  updatePhotoEditedUri: (id, uri) =>
    set((s) => ({
      photos: s.photos.map((p) => (p.id === id ? { ...p, editedUri: uri, status: 'edited' } : p)),
    })),

  removePhoto: (id) =>
    set((s) => ({
      photos: s.photos.filter((p) => p.id !== id),
      currentPhoto: s.currentPhoto?.id === id ? null : s.currentPhoto,
    })),

  setPhotos: (photos) => set({ photos }),

  setEditSettings: (settings) =>
    set((s) => ({ editSettings: { ...s.editSettings, ...settings } })),

  resetEditSettings: () => set({ editSettings: { ...DEFAULT_EDIT_SETTINGS } }),

  setIsEditing: (v) => set({ isEditing: v }),
}));
