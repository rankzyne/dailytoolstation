'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  getAiServiceUrl,
  inpaintInBrowser,
  shouldTryAiService,
} from '@/lib/browserAiFallback';
import {
  Brush,
  Square,
  Eraser,
  Undo2,
  Redo2,
  RotateCcw,
  Download,
  Loader2,
  SplitSquareHorizontal,
  Sparkles,
  ZoomIn,
  ZoomOut,
  AlertCircle,
} from 'lucide-react';

type SelectTool = 'brush' | 'rect' | 'erase';
type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp';

interface Props {
  initialFile: File;
  onResetAll: () => void;
}

/**
 * Genuine boundary-diffusion image inpainting on ImageData.
 * Fills masked pixels (mask[i] === 1) inward from unmasked neighbors.
 */
function inpaintImageData(imgData: ImageData, mask: Uint8Array, w: number, h: number) {
  const data = imgData.data;
  const known = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    known[i] = mask[i] === 0 ? 1 : 0;
  }

  let remaining = 0;
  for (let i = 0; i < w * h; i++) {
    if (known[i] === 0) remaining++;
  }
  if (remaining === 0) return;

  const maxPasses = 120;
  for (let pass = 0; pass < maxPasses && remaining > 0; pass++) {
    const newlyKnown: number[] = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (known[idx] === 1) continue;

        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;

        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
              const nIdx = ny * w + nx;
              if (known[nIdx] === 1) {
                const p = nIdx * 4;
                rSum += data[p];
                gSum += data[p + 1];
                bSum += data[p + 2];
                count++;
              }
            }
          }
        }

        if (count > 0) {
          const p = idx * 4;
          data[p] = Math.round(rSum / count);
          data[p + 1] = Math.round(gSum / count);
          data[p + 2] = Math.round(bSum / count);
          data[p + 3] = 255;
          newlyKnown.push(idx);
        }
      }
    }
    if (newlyKnown.length === 0) break;
    for (const idx of newlyKnown) known[idx] = 1;
    remaining -= newlyKnown.length;
  }

  // Smooth pass inside masked region
  for (let s = 0; s < 2; s++) {
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        if (mask[idx] === 0) continue;
        let r = 0;
        let g = 0;
        let b = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const p = ((y + dy) * w + (x + dx)) * 4;
            r += data[p];
            g += data[p + 1];
            b += data[p + 2];
          }
        }
        const p = idx * 4;
        data[p] = Math.round(r / 9);
        data[p + 1] = Math.round(g / 9);
        data[p + 2] = Math.round(b / 9);
      }
    }
  }
}

export function WatermarkRemoverStudio({ initialFile, onResetAll }: Props) {
  const [tool, setTool] = useState<SelectTool>('brush');
  const [brushSize, setBrushSize] = useState<number>(24);
  const [format, setFormat] = useState<ExportFormat>('image/png');
  const [zoom, setZoom] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'edit' | 'compare'>('edit');
  const [comparePos, setComparePos] = useState<number>(50);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [imageReady, setImageReady] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [origUrl, setOrigUrl] = useState<string>('');

  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const workCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const origImgRef = useRef<HTMLImageElement | null>(null);
  const isPaintingRef = useRef<boolean>(false);
  const rectStartRef = useRef<{ x: number; y: number } | null>(null);
  const [historyLen, setHistoryLen] = useState<number>(0);
  const historyRef = useRef<ImageData[]>([]);
  const histIdxRef = useRef<number>(-1);

  const redrawDisplay = useCallback(() => {
    const disp = displayCanvasRef.current;
    const work = workCanvasRef.current;
    const mask = maskCanvasRef.current;
    if (!disp || !work || !mask) return;
    if (disp.width !== work.width) disp.width = work.width;
    if (disp.height !== work.height) disp.height = work.height;
    const ctx = disp.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, disp.width, disp.height);
    ctx.drawImage(work, 0, 0);
    if (viewMode === 'edit') {
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.drawImage(mask, 0, 0);
      ctx.restore();
    }
  }, [viewMode]);

  useEffect(() => {
    let cancelled = false;
    setImageReady(false);
    setErrorMsg('');
    const url = URL.createObjectURL(initialFile);
    setOrigUrl(url);
    const img = new window.Image();
    img.onload = () => {
      if (cancelled) {
        URL.revokeObjectURL(url);
        return;
      }
      origImgRef.current = img;
      const w = img.naturalWidth;
      const h = img.naturalHeight;

      const work = document.createElement('canvas');
      work.width = w;
      work.height = h;
      const wCtx = work.getContext('2d');
      if (wCtx) wCtx.drawImage(img, 0, 0);
      workCanvasRef.current = work;

      const mask = document.createElement('canvas');
      mask.width = w;
      mask.height = h;
      maskCanvasRef.current = mask;

      if (wCtx) {
        historyRef.current = [wCtx.getImageData(0, 0, w, h)];
        histIdxRef.current = 0;
        setHistoryLen(1);
      }

      setImageReady(true);
      requestAnimationFrame(redrawDisplay);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      if (!cancelled) setErrorMsg('Could not decode the uploaded image.');
    };
    img.src = url;
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [initialFile, redrawDisplay]);

  useEffect(() => {
    if (imageReady) redrawDisplay();
  }, [imageReady, viewMode, redrawDisplay]);

  const paintMaskAt = (clientX: number, clientY: number) => {
    const disp = displayCanvasRef.current;
    const mask = maskCanvasRef.current;
    if (!disp || !mask) return;
    const rect = disp.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * mask.width;
    const y = ((clientY - rect.top) / rect.height) * mask.height;
    const r = (brushSize / rect.width) * mask.width;

    const ctx = mask.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2, r), 0, Math.PI * 2);
    if (tool === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#2563EB';
    }
    ctx.fill();
    ctx.restore();
    requestAnimationFrame(redrawDisplay);
  };

  const handleRemoveSelected = async () => {
    const work = workCanvasRef.current;
    const mask = maskCanvasRef.current;
    if (!work || !mask) return;
    setIsProcessing(true);
    setErrorMsg('');

    try {
      const w = work.width;
      const h = work.height;
      const wCtx = work.getContext('2d');
      const mCtx = mask.getContext('2d');
      if (!wCtx || !mCtx) return;

      // Build binary white-on-black mask canvas
      const mData = mCtx.getImageData(0, 0, w, h).data;
      let hasAny = false;
      const binMaskCanvas = document.createElement('canvas');
      binMaskCanvas.width = w;
      binMaskCanvas.height = h;
      const bmCtx = binMaskCanvas.getContext('2d');
      if (!bmCtx) return;
      const bmImg = bmCtx.createImageData(w, h);
      for (let i = 0; i < w * h; i++) {
        const p = i * 4;
        if (mData[p + 3] > 20) {
          hasAny = true;
          bmImg.data[p] = 255;
          bmImg.data[p + 1] = 255;
          bmImg.data[p + 2] = 255;
          bmImg.data[p + 3] = 255;
        } else {
          bmImg.data[p] = 0;
          bmImg.data[p + 1] = 0;
          bmImg.data[p + 2] = 0;
          bmImg.data[p + 3] = 255;
        }
      }
      if (!hasAny) {
        setIsProcessing(false);
        return;
      }
      bmCtx.putImageData(bmImg, 0, 0);

      const imgBlob = await new Promise<Blob | null>((r) => work.toBlob(r, 'image/png'));
      const maskBlob = await new Promise<Blob | null>((r) => binMaskCanvas.toBlob(r, 'image/png'));
      if (!imgBlob || !maskBlob) throw new Error('Failed to prepare image or mask.');

      let usedRemote = false;
      if (shouldTryAiService()) {
        try {
          const formData = new FormData();
          formData.append('image', imgBlob, 'image.png');
          formData.append('mask', maskBlob, 'mask.png');

          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 30000);
          const aiUrl = getAiServiceUrl();
          const res = await fetch(`${aiUrl}/inpaint`, {
            method: 'POST',
            body: formData,
            signal: controller.signal,
          });
          clearTimeout(timer);

          if (res.ok) {
            const outBlob = await res.blob();
            const outUrl = URL.createObjectURL(outBlob);
            const outImg = new window.Image();
            await new Promise<void>((resolve, reject) => {
              outImg.onload = () => resolve();
              outImg.onerror = () => reject(new Error('Failed to decode restored image.'));
              outImg.src = outUrl;
            });
            wCtx.clearRect(0, 0, w, h);
            wCtx.drawImage(outImg, 0, 0, w, h);
            URL.revokeObjectURL(outUrl);
            usedRemote = true;
          }
        } catch {
          // Fall back to browser-side inpainting below
        }
      }

      if (!usedRemote) {
        inpaintInBrowser(work, binMaskCanvas);
      }

      mCtx.clearRect(0, 0, w, h);

      const nextImgData = wCtx.getImageData(0, 0, w, h);
      const sliced = historyRef.current.slice(0, histIdxRef.current + 1);
      historyRef.current = [...sliced, nextImgData].slice(-15);
      histIdxRef.current = historyRef.current.length - 1;
      setHistoryLen(historyRef.current.length);
      redrawDisplay();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Object removal failed. Please ensure the AI service is running.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUndo = () => {
    if (histIdxRef.current <= 0 || !workCanvasRef.current) return;
    histIdxRef.current -= 1;
    const ctx = workCanvasRef.current.getContext('2d');
    if (ctx) ctx.putImageData(historyRef.current[histIdxRef.current], 0, 0);
    redrawDisplay();
  };

  const handleRedo = () => {
    if (histIdxRef.current >= historyRef.current.length - 1 || !workCanvasRef.current) return;
    histIdxRef.current += 1;
    const ctx = workCanvasRef.current.getContext('2d');
    if (ctx) ctx.putImageData(historyRef.current[histIdxRef.current], 0, 0);
    redrawDisplay();
  };

  const handleDownload = async () => {
    const work = workCanvasRef.current;
    if (!work) return;
    const blob = await new Promise<Blob | null>((r) =>
      work.toBlob(r, format, format === 'image/png' ? undefined : 0.94)
    );
    if (!blob) return;
    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `restored-image.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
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
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyLen <= 1}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
            title="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700"
            title="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const m = maskCanvasRef.current;
              if (m) m.getContext('2d')?.clearRect(0, 0, m.width, m.height);
              redrawDisplay();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear Mask</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('edit')}
              className={`rounded-md px-3 py-1 text-xs font-semibold ${
                viewMode === 'edit' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
              }`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compare')}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold ${
                viewMode === 'compare' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
              }`}
            >
              <SplitSquareHorizontal className="h-3.5 w-3.5" /> Compare
            </button>
          </div>

          <div className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-1 sm:flex">
            <button type="button" onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.15).toFixed(2)))}>
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[40px] text-center text-xs font-bold">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.15).toFixed(2)))}>
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onResetAll}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
          >
            New Image
          </button>
        </div>
      </div>

      {/* 3-Panel Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-[76px_1fr_320px]">
        {/* Left Toolbar */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50/60 p-2 lg:flex-col lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-slate-900/60">
          {[
            { id: 'brush' as const, label: 'Brush', icon: Brush },
            { id: 'rect' as const, label: 'Box', icon: Square },
            { id: 'erase' as const, label: 'Erase', icon: Eraser },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTool(t.id)}
                className={`flex shrink-0 flex-col items-center gap-1 rounded-xl px-2.5 py-2.5 text-[11px] font-semibold ${
                  tool === t.id ? 'bg-[#2563EB] text-white' : 'text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Center Canvas */}
        <div className="relative flex min-h-[400px] items-center justify-center overflow-hidden bg-slate-100 p-4 sm:min-h-[480px] dark:bg-slate-900">
          {viewMode === 'compare' ? (
            <div className="relative max-h-[440px] max-w-full overflow-hidden rounded-xl shadow-xl">
              <canvas
                ref={displayCanvasRef}
                className="block max-h-[440px] max-w-full select-none object-contain"
              />
              {origUrl && (
                <div className="absolute inset-0 overflow-hidden" style={{ width: `${comparePos}%` }}>
                  <img
                    src={origUrl}
                    alt="Original"
                    className="block h-full max-h-[440px] max-w-none select-none object-contain"
                  />
                </div>
              )}
              <input
                type="range"
                min={0}
                max={100}
                value={comparePos}
                onChange={(e) => setComparePos(Number(e.target.value))}
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              />
            </div>
          ) : (
            <div style={{ transform: `scale(${zoom})` }} className="transition-transform duration-75">
              <canvas
                ref={displayCanvasRef}
                onPointerDown={(e) => {
                  if (tool === 'rect') {
                    const disp = displayCanvasRef.current;
                    const mask = maskCanvasRef.current;
                    if (!disp || !mask) return;
                    const rect = disp.getBoundingClientRect();
                    rectStartRef.current = {
                      x: ((e.clientX - rect.left) / rect.width) * mask.width,
                      y: ((e.clientY - rect.top) / rect.height) * mask.height,
                    };
                  } else {
                    isPaintingRef.current = true;
                    paintMaskAt(e.clientX, e.clientY);
                  }
                }}
                onPointerMove={(e) => {
                  if (isPaintingRef.current) paintMaskAt(e.clientX, e.clientY);
                }}
                onPointerUp={(e) => {
                  if (tool === 'rect' && rectStartRef.current) {
                    const disp = displayCanvasRef.current;
                    const mask = maskCanvasRef.current;
                    if (disp && mask) {
                      const rect = disp.getBoundingClientRect();
                      const ex = ((e.clientX - rect.left) / rect.width) * mask.width;
                      const ey = ((e.clientY - rect.top) / rect.height) * mask.height;
                      const sx = rectStartRef.current.x;
                      const sy = rectStartRef.current.y;
                      const ctx = mask.getContext('2d');
                      if (ctx) {
                        ctx.fillStyle = '#2563EB';
                        ctx.fillRect(
                          Math.min(sx, ex),
                          Math.min(sy, ey),
                          Math.abs(ex - sx),
                          Math.abs(ey - sy)
                        );
                        requestAnimationFrame(redrawDisplay);
                      }
                    }
                    rectStartRef.current = null;
                  }
                  isPaintingRef.current = false;
                }}
                className="max-h-[430px] max-w-full cursor-crosshair rounded-lg object-contain shadow-xl"
              />
            </div>
          )}
        </div>

        {/* Right Settings Panel */}
        <div className="flex flex-col justify-between border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Removal Settings
            </h3>
            <p className="text-xs text-muted">
              Paint over the unwanted watermark, text, or object, then click Remove Selected Area.
            </p>

            {tool !== 'rect' && (
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <span>Brush Size</span>
                  <span>{brushSize}px</span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={80}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>
            )}

            <button
              type="button"
              onClick={handleRemoveSelected}
              disabled={isProcessing}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] py-3 text-xs font-bold text-white shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              <span>{isProcessing ? 'Restoring...' : 'Remove Selected Area'}</span>
            </button>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4">
            <div className="grid grid-cols-3 gap-1.5">
              {(['image/png', 'image/jpeg', 'image/webp'] as ExportFormat[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFormat(f)}
                  className={`rounded-lg border py-1.5 text-xs font-bold uppercase ${
                    format === f ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                  }`}
                >
                  {f.split('/')[1].replace('jpeg', 'jpg')}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-3 text-xs font-bold text-white shadow-md hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              <span>Download Restored Image</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
