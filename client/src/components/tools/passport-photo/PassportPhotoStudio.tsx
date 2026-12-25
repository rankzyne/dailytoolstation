'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getAiServiceUrl,
  removeBackgroundInBrowser,
  shouldTryAiService,
} from '@/lib/browserAiFallback';
import { PDFDocument } from 'pdf-lib';
import {
  Download,
  Sparkles,
  Loader2,
  RotateCcw,
  Eye,
  EyeOff,
  Printer,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react';

interface CountryPreset {
  id: string;
  label: string;
  physical: string;
  w: number; // px at 300 DPI
  h: number;
  wMm: number;
  hMm: number;
}

const COUNTRY_PRESETS: CountryPreset[] = [
  { id: 'us-passport', label: 'United States — Passport / Visa (2×2 in)', physical: '51 × 51 mm', w: 600, h: 600, wMm: 50.8, hMm: 50.8 },
  { id: 'in-passport', label: 'India — Passport / Visa (35×45 mm)', physical: '35 × 45 mm', w: 413, h: 531, wMm: 35, hMm: 45 },
  { id: 'uk-passport', label: 'United Kingdom — Passport (35×45 mm)', physical: '35 × 45 mm', w: 413, h: 531, wMm: 35, hMm: 45 },
  { id: 'ca-passport', label: 'Canada — Passport (50×70 mm)', physical: '50 × 70 mm', w: 591, h: 827, wMm: 50, hMm: 70 },
  { id: 'eu-passport', label: 'EU / Germany / France (35×45 mm)', physical: '35 × 45 mm', w: 413, h: 531, wMm: 35, hMm: 45 },
  { id: 'au-passport', label: 'Australia — Passport (35×45 mm)', physical: '35 × 45 mm', w: 413, h: 531, wMm: 35, hMm: 45 },
  { id: 'sg-passport', label: 'Singapore / Japan / UAE (35×45 mm)', physical: '35 × 45 mm', w: 413, h: 531, wMm: 35, hMm: 45 },
];

type BgOption = 'original' | '#FFFFFF' | '#F1F5F9' | '#E0F2FE' | 'transparent';
type SheetPaper = '4x6' | 'a4';

interface Props {
  initialFile: File;
  onResetAll: () => void;
}

export function PassportPhotoStudio({ initialFile, onResetAll }: Props) {
  const [studioMode, setStudioMode] = useState<'official' | 'pro'>('official');
  const [presetId, setPresetId] = useState<string>('us-passport');
  const [targetKb, setTargetKb] = useState<number>(0); // 0 = no target limit
  const [zoom, setZoom] = useState<number>(1.15);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [rotation, setRotation] = useState<number>(0);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [showGuides, setShowGuides] = useState<boolean>(true);

  const [bgOption, setBgOption] = useState<BgOption>('original');
  const [isRemovingBg, setIsRemovingBg] = useState<boolean>(false);
  const [hasCutout, setHasCutout] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [imageReady, setImageReady] = useState<boolean>(false);

  const [exportMode, setExportMode] = useState<'single' | 'sheet'>('single');
  const [sheetPaper, setSheetPaper] = useState<SheetPaper>('4x6');
  const [sheetCopies, setSheetCopies] = useState<number>(4);
  const [showCutGuides, setShowCutGuides] = useState<boolean>(true);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');

  const liveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const origImgRef = useRef<HTMLImageElement | null>(null);
  const cutoutImgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; ox: number; oy: number } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const preset = useMemo(
    () => COUNTRY_PRESETS.find((p) => p.id === presetId) ?? COUNTRY_PRESETS[0],
    [presetId]
  );

  // Load initial photo once (safe under React Strict Mode)
  useEffect(() => {
    let cancelled = false;
    setImageReady(false);
    setErrorMsg('');
    const url = URL.createObjectURL(initialFile);
    const img = new window.Image();
    img.onload = () => {
      if (cancelled) {
        URL.revokeObjectURL(url);
        return;
      }
      origImgRef.current = img;
      setImageReady(true);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      if (!cancelled) {
        setErrorMsg('Could not decode the uploaded image. Please try a JPG, PNG, or WebP photo.');
      }
    };
    img.src = url;
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
      abortRef.current?.abort();
    };
  }, [initialFile]);

  const drawPassportPhoto = useCallback(
    (targetCanvas: HTMLCanvasElement, w: number, h: number) => {
      const src = hasCutout && bgOption !== 'original' && cutoutImgRef.current
        ? cutoutImgRef.current
        : origImgRef.current;
      if (!src) return;

      if (targetCanvas.width !== w) targetCanvas.width = w;
      if (targetCanvas.height !== h) targetCanvas.height = h;
      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, w, h);

      if (bgOption !== 'original' && bgOption !== 'transparent') {
        ctx.fillStyle = bgOption;
        ctx.fillRect(0, 0, w, h);
      } else if (format === 'image/jpeg' && bgOption === 'transparent') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
      }

      const sw = src.naturalWidth || src.width;
      const sh = src.naturalHeight || src.height;
      const baseScale = Math.max(w / sw, h / sh) * zoom;
      const drawW = sw * baseScale;
      const drawH = sh * baseScale;

      ctx.save();
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(w / 2 + (offsetX * w) / 100, h / 2 + (offsetY * h) / 100);
      if (rotation !== 0) ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(src, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    },
    [bgOption, brightness, contrast, format, hasCutout, offsetX, offsetY, rotation, zoom]
  );

  // Live canvas preview via rAF
  useEffect(() => {
    if (!imageReady || !liveCanvasRef.current) return;
    const raf = requestAnimationFrame(() => {
      if (liveCanvasRef.current) {
        drawPassportPhoto(liveCanvasRef.current, preset.w, preset.h);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [imageReady, drawPassportPhoto, preset.w, preset.h]);

  const handleRemoveBackground = async () => {
    if (hasCutout) {
      setBgOption('#FFFFFF');
      return;
    }
    setIsRemovingBg(true);
    setErrorMsg('');
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      let blob: Blob | null = null;
      if (shouldTryAiService()) {
        try {
          const formData = new FormData();
          formData.append('file', initialFile, initialFile.name);
          const aiUrl = getAiServiceUrl();
          const res = await fetch(`${aiUrl}/remove-bg`, {
            method: 'POST',
            body: formData,
            signal: controller.signal,
          });
          if (res.ok) {
            blob = await res.blob();
          }
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') throw err;
        }
      }

      if (!blob) {
        blob = await removeBackgroundInBrowser(initialFile);
      }
      const url = URL.createObjectURL(blob);
      const img = new window.Image();
      img.onload = () => {
        cutoutImgRef.current = img;
        setHasCutout(true);
        setBgOption('#FFFFFF');
        setIsRemovingBg(false);
      };
      img.src = url;
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not remove background. Please try again.'
      );
      setIsRemovingBg(false);
    }
  };

  const handleDownloadSingle = async () => {
    const c = document.createElement('canvas');
    drawPassportPhoto(c, preset.w, preset.h);
    let blob: Blob | null = null;
    if (format === 'image/jpeg' && targetKb > 0) {
      let q = 0.92;
      for (let i = 0; i < 7; i++) {
        blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', q));
        if (!blob || blob.size <= targetKb * 1024 || q <= 0.25) break;
        q -= 0.12;
      }
    } else {
      blob = await new Promise<Blob | null>((r) =>
        c.toBlob(r, format, format === 'image/png' ? undefined : 0.94)
      );
    }
    if (!blob) return;
    const ext = format === 'image/png' ? 'png' : 'jpg';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `passport-photo-${preset.w}x${preset.h}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPrintSheet = async (asPdf: boolean) => {
    // 300 DPI sheet dimensions
    const sheetW = sheetPaper === '4x6' ? 1800 : 2480; // 6x4 landscape or A4 portrait
    const sheetH = sheetPaper === '4x6' ? 1200 : 3508;

    const single = document.createElement('canvas');
    drawPassportPhoto(single, preset.w, preset.h);

    const sheet = document.createElement('canvas');
    sheet.width = sheetW;
    sheet.height = sheetH;
    const ctx = sheet.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, sheetW, sheetH);

    const gap = 36;
    const cols = Math.max(1, Math.floor((sheetW - gap) / (preset.w + gap)));
    let placed = 0;
    for (let r = 0; placed < sheetCopies; r++) {
      for (let col = 0; col < cols && placed < sheetCopies; col++) {
        const x = gap + col * (preset.w + gap);
        const y = gap + r * (preset.h + gap);
        if (y + preset.h > sheetH - gap) break;
        ctx.drawImage(single, x, y);
        if (showCutGuides) {
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, preset.w, preset.h);
        }
        placed++;
      }
      if (gap + (r + 1) * (preset.h + gap) > sheetH) break;
    }

    if (asPdf) {
      const jpgBlob = await new Promise<Blob | null>((r) => sheet.toBlob(r, 'image/jpeg', 0.95));
      if (!jpgBlob) return;
      const pdfDoc = await PDFDocument.create();
      const embedded = await pdfDoc.embedJpg(await jpgBlob.arrayBuffer());
      const ptW = sheetPaper === '4x6' ? 432 : 595.28;
      const ptH = sheetPaper === '4x6' ? 288 : 841.89;
      const page = pdfDoc.addPage([ptW, ptH]);
      page.drawImage(embedded, { x: 0, y: 0, width: ptW, height: ptH });
      const bytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `passport-sheet-${sheetPaper}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } else {
      const blob = await new Promise<Blob | null>((r) => sheet.toBlob(r, 'image/jpeg', 0.95));
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `passport-sheet-${sheetPaper}.jpg`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950">
      {errorMsg && (
        <div className="flex items-center gap-2 border-b border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGuides((g) => !g)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {showGuides ? <Eye className="h-3.5 w-3.5 text-[#2563EB]" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span>Face Guides</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1.15);
              setOffsetX(0);
              setOffsetY(0);
              setRotation(0);
              setBrightness(100);
              setContrast(100);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
        >
          Upload New Photo
        </button>
      </div>

      {/* Main Canvas + Right Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px]">
        {/* Central Interactive Canvas */}
        <div className="relative flex min-h-[420px] flex-col items-center justify-center bg-[#F1F5F9] p-6 dark:bg-slate-900">
          <div
            className="relative cursor-move overflow-hidden rounded-xl border-2 border-white bg-white shadow-2xl"
            style={{
              aspectRatio: `${preset.w} / ${preset.h}`,
              height: '360px',
              maxWidth: '100%',
            }}
            onPointerDown={(e) => {
              dragRef.current = { startX: e.clientX, startY: e.clientY, ox: offsetX, oy: offsetY };
            }}
            onPointerMove={(e) => {
              const d = dragRef.current;
              if (!d) return;
              setOffsetX(Math.max(-50, Math.min(50, d.ox + ((e.clientX - d.startX) / 360) * 100)));
              setOffsetY(Math.max(-50, Math.min(50, d.oy + ((e.clientY - d.startY) / 360) * 100)));
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
            onPointerLeave={() => {
              dragRef.current = null;
            }}
          >
            <canvas ref={liveCanvasRef} className="h-full w-full object-contain" />

            {/* Face Alignment Guides Overlay */}
            {showGuides && (
              <svg
                viewBox="0 0 100 120"
                className="pointer-events-none absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
              >
                <ellipse
                  cx="50"
                  cy="52"
                  rx="24"
                  ry="32"
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth="0.8"
                  strokeDasharray="3 2"
                />
                <line x1="0" y1="48" x2="100" y2="48" stroke="#22D3EE" strokeWidth="0.6" strokeDasharray="2 2" />
                <line x1="50" y1="0" x2="50" y2="120" stroke="#22D3EE" strokeWidth="0.5" strokeDasharray="2 2" />
              </svg>
            )}
          </div>

          <p className="mt-3 text-xs font-semibold text-muted">
            Drag photo to align face &bull; Output: {preset.w}&times;{preset.h} px ({preset.physical} @ 300 DPI)
          </p>
        </div>

        {/* Right Settings Panel */}
        <div className="flex flex-col justify-between border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setStudioMode('official')}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  studioMode === 'official' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-slate-600'
                }`}
              >
                Official Passport
              </button>
              <button
                type="button"
                onClick={() => setStudioMode('pro')}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  studioMode === 'pro' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-slate-600'
                }`}
              >
                Pro Studio
              </button>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-muted">Country &amp; Document Preset</label>
              <select
                value={presetId}
                onChange={(e) => setPresetId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"
              >
                {COUNTRY_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex justify-between text-xs font-semibold">
                <span>Zoom</span>
                <span>{Math.round(zoom * 100)}%</span>
              </div>
              <input
                type="range"
                min={80}
                max={250}
                value={Math.round(zoom * 100)}
                onChange={(e) => setZoom(Number(e.target.value) / 100)}
                className="w-full accent-[#2563EB]"
              />
              <div className="flex justify-between text-xs font-semibold">
                <span>Straighten</span>
                <span>{rotation}&deg;</span>
              </div>
              <input
                type="range"
                min={-15}
                max={15}
                value={rotation}
                onChange={(e) => setRotation(Number(e.target.value))}
                className="w-full accent-[#2563EB]"
              />
            </div>

            {/* Studio Photo Enhance */}
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <span className="text-xs font-bold text-[#0F172A]">Studio Enhance</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: 'Original', b: 100, c: 100 },
                  { label: 'Studio Pro', b: 108, c: 112 },
                  { label: 'Soft Light', b: 112, c: 104 },
                ].map((presetOpt) => {
                  const active = brightness === presetOpt.b && contrast === presetOpt.c;
                  return (
                    <button
                      key={presetOpt.label}
                      type="button"
                      onClick={() => {
                        setBrightness(presetOpt.b);
                        setContrast(presetOpt.c);
                      }}
                      className={`rounded-lg border py-1.5 text-[11px] font-semibold ${
                        active ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                      }`}
                    >
                      {presetOpt.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between text-[11px] font-semibold text-muted">
                <span>Brightness: {brightness}%</span>
                <span>Contrast: {contrast}%</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="range"
                  min={75}
                  max={135}
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
                <input
                  type="range"
                  min={75}
                  max={135}
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>
            </div>

            {/* Background Removal & Replacement */}
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F172A]">Background</span>
                <button
                  type="button"
                  onClick={handleRemoveBackground}
                  disabled={isRemovingBg}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  {isRemovingBg ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                  <span>{isRemovingBg ? 'Removing...' : hasCutout ? 'Cutout Ready' : 'AI Remove BG'}</span>
                </button>
              </div>
              <div className="flex items-center gap-2">
                {(['original', '#FFFFFF', '#F1F5F9', '#E0F2FE'] as BgOption[]).map((bg) => (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => {
                      if (bg !== 'original' && !hasCutout) {
                        handleRemoveBackground();
                      } else {
                        setBgOption(bg);
                      }
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold capitalize ${
                      bgOption === bg ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                    }`}
                  >
                    {bg === 'original' ? 'Original' : bg === '#FFFFFF' ? 'White' : bg === '#F1F5F9' ? 'Grey' : 'Blue'}
                  </button>
                ))}
              </div>
            </div>

            {/* Export Mode: Single vs Print Sheet */}
            <div className="space-y-2 border-t border-slate-100 pt-3">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setExportMode('single')}
                  className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 text-xs font-semibold ${
                    exportMode === 'single' ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" />
                  <span>Single Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExportMode('sheet')}
                  className={`inline-flex items-center justify-center gap-1 rounded-lg border py-1.5 text-xs font-semibold ${
                    exportMode === 'sheet' ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                  }`}
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Sheet</span>
                </button>
              </div>

              {exportMode === 'sheet' && (
                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['4x6', 'a4'] as SheetPaper[]).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => setSheetPaper(sp)}
                        className={`rounded-lg border py-1 text-xs font-semibold uppercase ${
                          sheetPaper === sp ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                        }`}
                      >
                        {sp === '4x6' ? '4×6 in' : 'A4'}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {[2, 4, 6, 8].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setSheetCopies(n)}
                        className={`rounded-lg border py-1 text-xs font-semibold ${
                          sheetCopies === n ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                        }`}
                      >
                        {n}x
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={showCutGuides}
                      onChange={(e) => setShowCutGuides(e.target.checked)}
                    />
                    <span>Show Cutting Guides</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-2 border-t border-slate-200 pt-4">
            {exportMode === 'single' ? (
              <>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['image/jpeg', 'image/png'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFormat(f)}
                      className={`rounded-lg border py-1 text-xs font-bold uppercase ${
                        format === f ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                      }`}
                    >
                      {f.split('/')[1].replace('jpeg', 'jpg')}
                    </button>
                  ))}
                </div>
                {format === 'image/jpeg' && (
                  <div className="grid grid-cols-4 gap-1">
                    {[
                      { label: 'Max', v: 0 },
                      { label: '50KB', v: 50 },
                      { label: '100KB', v: 100 },
                      { label: '200KB', v: 200 },
                    ].map((t) => (
                      <button
                        key={t.label}
                        type="button"
                        onClick={() => setTargetKb(t.v)}
                        className={`rounded-lg border py-1 text-[11px] font-semibold ${
                          targetKb === t.v
                            ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleDownloadSingle}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] py-3 text-xs font-bold text-white shadow-md hover:shadow-lg"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Passport Photo</span>
                </button>
              </>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => handleDownloadPrintSheet(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] py-2.5 text-xs font-bold text-white shadow-md"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Print Sheet (JPG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPrintSheet(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] py-2.5 text-xs font-bold text-white"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Print Sheet (PDF)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
