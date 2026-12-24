export type ToolTab =
  | 'crop'
  | 'resize'
  | 'move'
  | 'rotate'
  | 'flip'
  | 'adjust'
  | 'canvas'
  | 'watermark';

export type ResizeMode = 'fit' | 'fill' | 'stretch' | 'pad';

export type OutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface CropRect {
  /** Normalized 0..1 coordinates relative to the source image */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface EditState {
  crop: CropRect;
  cropAspect: number | null; // null = free
  width: number;
  height: number;
  lockAspect: boolean;
  preventUpscale: boolean;
  resizeMode: ResizeMode;
  rotation: number; // -180..180
  flipH: boolean;
  flipV: boolean;
  // Adjustments (100 = neutral, except blur/grayscale/sepia/hue = 0)
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  grayscale: number;
  sepia: number;
  hue: number;
  // Canvas & Background
  canvasPadding: number;
  canvasBg: string; // 'transparent' or hex
  cornerRadius: number;
  // Watermark
  watermarkText: string;
  watermarkColor: string;
  watermarkSize: number;
  watermarkOpacity: number;
  watermarkRotation: number;
  watermarkRepeat: boolean;
  // Export
  format: OutputFormat;
  quality: number; // 0.1..1
  filename: string;
}

export interface ImageItem {
  id: string;
  file: File;
  name: string;
  originalUrl: string;
  origW: number;
  origH: number;
  size: number;
  state: EditState;
  history: EditState[];
  historyIndex: number;
}

export function createDefaultState(origW: number, origH: number, name: string): EditState {
  const baseName = name.replace(/\.[^.]+$/, '') || 'resized-image';
  return {
    crop: { x: 0, y: 0, width: 1, height: 1 },
    cropAspect: null,
    width: origW,
    height: origH,
    lockAspect: true,
    preventUpscale: false,
    resizeMode: 'fit',
    rotation: 0,
    flipH: false,
    flipV: false,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    blur: 0,
    grayscale: 0,
    sepia: 0,
    hue: 0,
    canvasPadding: 0,
    canvasBg: 'transparent',
    cornerRadius: 0,
    watermarkText: '',
    watermarkColor: '#FFFFFF',
    watermarkSize: 28,
    watermarkOpacity: 0.7,
    watermarkRotation: -25,
    watermarkRepeat: false,
    format: 'image/png',
    quality: 0.92,
    filename: `${baseName}-resized`,
  };
}
