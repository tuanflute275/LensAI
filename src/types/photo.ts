import type { AnalysisResult } from './ai';

export type PhotoSource = 'camera' | 'library';
export type PhotoStatus = 'pending' | 'analyzing' | 'analyzed' | 'edited' | 'error';

export interface Photo {
  id: string;
  uri: string;
  thumbnailUri?: string;
  width: number;
  height: number;
  source: PhotoSource;
  status: PhotoStatus;
  createdAt: number;
  analysis?: AnalysisResult;
  editedUri?: string;
  editSettings?: EditSettings;
}

export interface EditSettings {
  exposure: number;       // -1 to 1
  contrast: number;       // -1 to 1
  brightness: number;     // -1 to 1
  saturation: number;     // -1 to 1
  highlights: number;     // -1 to 1
  shadows: number;        // -1 to 1
  temperature: number;    // -1 to 1 (warm/cool)
  sharpness: number;      // 0 to 1
  crop?: CropSettings;
  rotation?: number;      // degrees
}

export interface CropSettings {
  x: number;      // ratio 0-1
  y: number;      // ratio 0-1
  width: number;  // ratio 0-1
  height: number; // ratio 0-1
}

export const DEFAULT_EDIT_SETTINGS: EditSettings = {
  exposure: 0,
  contrast: 0,
  brightness: 0,
  saturation: 0,
  highlights: 0,
  shadows: 0,
  temperature: 0,
  sharpness: 0,
};

export interface PhotoCategory {
  id: string;
  name: string;
  nameVi: string;
  icon: string;
  count: number;
}

export interface PoseCategory {
  id: string;
  name: string;
  nameVi: string;
  icon: string;
  description: string;
}

export interface Pose {
  id: string;
  categoryId: string;
  name: string;
  nameVi: string;
  imageUrl: string;
  description: string;
  descriptionVi: string;
  instructions: PoseInstruction[];
  cameraAngle: string;
  cameraAngleVi: string;
  difficulty: 'easy' | 'medium' | 'hard';
  tags: string[];
}

export interface PoseInstruction {
  step: number;
  body: 'hands' | 'feet' | 'head' | 'body' | 'face';
  instruction: string;
  instructionVi: string;
}
