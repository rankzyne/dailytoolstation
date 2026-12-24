export type BgToolTab =
  | 'ai'
  | 'erase'
  | 'restore'
  | 'refine'
  | 'background'
  | 'shadow'
  | 'adjust';

export type BgMode = 'transparent' | 'solid' | 'gradient' | 'image' | 'blur';
export type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export interface BgEditState {
  bgMode: BgMode;
  solidColor: string;
  gradColor1: string;
  gradColor2: string;
  gradAngle: number;
  bgBlur: number;
  bgImageUrl: string;
  // Shadow
  shadowEnabled: boolean;
  shadowBlur: number;
  shadowOpacity: number;
  shadowOffsetX: number;
  shadowOffsetY: number;
  shadowColor: string;
  // Edge refine
  edgeFeather: number;
  // Subject adjustments
  brightness: number;
  contrast: number;
  saturation: number;
  // Brush
  brushSize: number;
  brushOpacity: number;
  // Export
  format: ExportFormat;
  quality: number;
  filename: string;
}

export interface BgImageItem {
  id: string;
  file: File;
  name: string;
  originalUrl: string;
  origW: number;
  origH: number;
  size: number;
  status: 'idle' | 'processing' | 'done' | 'error';
  statusText: string;
  errorMsg: string;
  state: BgEditState;
}

export function createDefaultBgState(name: string): BgEditState {
  const baseName = name.replace(/\.[^.]+$/, '') || 'cutout';
  return {
    bgMode: 'transparent',
    solidColor: '#FFFFFF',
    gradColor1: '#2563EB',
    gradColor2: '#7C3AED',
    gradAngle: 135,
    bgBlur: 12,
    bgImageUrl: '',
    shadowEnabled: false,
    shadowBlur: 18,
    shadowOpacity: 0.35,
    shadowOffsetX: 0,
    shadowOffsetY: 12,
    shadowColor: '#0F172A',
    edgeFeather: 0,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    brushSize: 28,
    brushOpacity: 1,
    format: 'image/png',
    quality: 0.92,
    filename: `${baseName}-no-bg`,
  };
}
