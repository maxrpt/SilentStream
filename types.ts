export enum ProcessingStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export interface VideoFile {
  id: string;
  file: File;
  previewUrl: string;
  status: ProcessingStatus;
  progress: number; // 0 to 100
  downloadUrl?: string;
  error?: string;
  originalName: string;
}

export interface VideoProcessingOptions {
  removeAudio: boolean;
}