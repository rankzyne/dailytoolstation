'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Download,
  Eraser,
  RotateCcw,
  PenTool,
  Trash2,
  AlertCircle,
} from 'lucide-react';

interface Props {
  initialFile: File | null;
  initialMode: 'upload' | 'draw';
  onResetAll: () => void;
}

const DIM_PRESETS = [
  { label: '140×60', w: 140, h: 60 },
  { label: '150×50', w: 150, h: 50 },
  { label: '200×60', w: 200, h: 60 },
  { label: '300×100', w: 300, h: 100 },
  { label: '600×200', w: 600, h: 200 },
];

export function SignatureStudio({ initialFile, initialMode, onResetAll }: Props) {
  const [mode, setMode] = useState<'edit' | 'draw'>(initialMode === 'draw' ? 'draw' : 'edit');
  const [width, setWidth] = useState<number>(300);
  const [height, setHeight] = useState<number>(100);
  const [autoClean, setAutoClean] = useState<boolean>(false);
  const [cleanThreshold, setCleanThreshold] = useState<number>(175);
  const [bgMode, setBgMode] = useState<'white' | 'transparent'>('white');
  const [inkMode, setInkMode] = useState<'original' | 'black' | 'blue'>('original');
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [targetKb, setTargetKb] = useState<number>(20);
  const [imageReady, setImageReady] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [actualSize, setActualSize] = useState<number | null>(null);

  // Draw mode state
  const [drawColor, setDrawColor] = useState<'#0F172A' | '#1D4ED8'>('#0F172A');
  const [strokeWidth, setStrokeWidth] = useState<number>(4);

  const liveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const origImgRef = useRef<HTMLImageElement | null>(null);
  const isDrawingRef = useRef<boolean>(false);

  // Load initial file safely under React Strict Mode
  useEffect(() => {
    if (!initialFile) return;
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
      if (!cancelled) setErrorMsg('Could not decode the signature image.');
    };
    img.src = url;
    return () => {
      cancelled = true;
      URL.revokeObjectURL(url);
    };
  }, [initialFile]);

  const renderSignature = useCallback(
    (targetCanvas: HTMLCanvasElement, outW: number, outH: number) => {
      const src = origImgRef.current;
      if (!src) return;

      if (targetCanvas.width !== outW) targetCanvas.width = outW;
      if (targetCanvas.height !== outH) targetCanvas.height = outH;
      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, outW, outH);
      if (bgMode === 'white' || format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, outW, outH);
      }

      const sw = src.naturalWidth || src.width;
      const sh = src.naturalHeight || src.height;
      const ratio = Math.min((outW - 12) / sw, (outH - 8) / sh);
      const dw = Math.max(1, Math.round(sw * ratio));
      const dh = Math.max(1, Math.round(sh * ratio));
      const dx = Math.round((outW - dw) / 2);
      const dy = Math.round((outH - dh) / 2);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(src, dx, dy, dw, dh);

      if (autoClean || inkMode !== 'original') {
        const imgData = ctx.getImageData(0, 0, outW, outH);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (autoClean && lum > cleanThreshold) {
            if (bgMode === 'transparent' && format === 'image/png') {
              d[i + 3] = 0;
            } else {
              d[i] = 255;
              d[i + 1] = 255;
              d[i + 2] = 255;
            }
          } else if (inkMode === 'black') {
            d[i] = 15;
            d[i + 1] = 23;
            d[i + 2] = 42;
          } else if (inkMode === 'blue') {
            d[i] = 29;
            d[i + 1] = 78;
            d[i + 2] = 216;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }
    },
    [autoClean, bgMode, cleanThreshold, format, inkMode]
  );

  useEffect(() => {
    if (mode !== 'edit' || !imageReady || !liveCanvasRef.current) return;
    const raf = requestAnimationFrame(() => {
      if (liveCanvasRef.current) {
        renderSignature(liveCanvasRef.current, width, height);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [mode, imageReady, renderSignature, width, height]);

  // Draw canvas helpers
  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = drawCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const rect = c.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * c.width;
    const y = ((e.clientY - rect.top) / rect.height) * c.height;
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = drawColor;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !drawCanvasRef.current) return;
    const c = drawCanvasRef.current;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const rect = c.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * c.width;
    const y = ((e.clientY - rect.top) / rect.height) * c.height;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleUseDrawnSignature = () => {
    const c = drawCanvasRef.current;
    if (!c) return;
    c.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const img = new window.Image();
      img.onload = () => {
        origImgRef.current = img;
        setImageReady(true);
        setMode('edit');
      };
      img.src = url;
    }, 'image/png');
  };

  const handleDownload = async () => {
    const c = document.createElement('canvas');
    renderSignature(c, width, height);
    let blob: Blob | null = null;
    if (format === 'image/jpeg' && targetKb > 0) {
      let q = 0.94;
      for (let i = 0; i < 8; i++) {
        blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', q));
        if (!blob || blob.size <= targetKb * 1024 || q <= 0.2) break;
        q -= 0.1;
      }
    } else {
      blob = await new Promise<Blob | null>((r) =>
        c.toBlob(r, format, format === 'image/png' ? undefined : 0.92)
      );
    }
    if (!blob) return;
    setActualSize(blob.size);
    const ext = format === 'image/png' ? 'png' : 'jpg';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `signature-${width}x${height}.${ext}`;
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
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('draw')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              mode === 'draw'
                ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            <span>Draw Signature</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoClean(false);
              setInkMode('original');
              setBgMode('white');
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
          Clear All
        </button>
      </div>

      {mode === 'draw' ? (
        <div className="flex flex-col items-center justify-center gap-4 bg-[#F8FAFF] p-6">
          <p className="text-xs font-semibold text-muted">
            Draw your signature below using mouse, touch, or stylus:
          </p>
          <canvas
            ref={drawCanvasRef}
            width={640}
            height={220}
            onPointerDown={startDraw}
            onPointerMove={moveDraw}
            onPointerUp={() => {
              isDrawingRef.current = false;
            }}
            onPointerLeave={() => {
              isDrawingRef.current = false;
            }}
            className="w-full max-w-[640px] touch-none rounded-2xl border-2 border-dashed border-blue-300 bg-white shadow-inner"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawColor('#0F172A')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                drawColor === '#0F172A' ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'bg-white'
              }`}
            >
              Black Ink
            </button>
            <button
              type="button"
              onClick={() => setDrawColor('#1D4ED8')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${
                drawColor === '#1D4ED8' ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'bg-white'
              }`}
            >
              Blue Ink
            </button>
            <input
              type="range"
              min={2}
              max={10}
              value={strokeWidth}
              onChange={(e) => setStrokeWidth(Number(e.target.value))}
              className="w-24 accent-[#2563EB]"
            />
            <button
              type="button"
              onClick={() => {
                const c = drawCanvasRef.current;
                if (c) c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </button>
            <button
              type="button"
              onClick={handleUseDrawnSignature}
              className="rounded-full bg-[#2563EB] px-6 py-2 text-xs font-bold text-white shadow-md hover:bg-[#1D4ED8]"
            >
              Use Signature &rarr;
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px]">
          {/* Center Preview */}
          <div className="flex min-h-[360px] flex-col items-center justify-center bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9),linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9)] bg-[length:20px_20px] bg-[position:0_0,10px_10px] p-6 dark:bg-slate-900">
            <canvas
              ref={liveCanvasRef}
              className="max-h-[260px] max-w-full rounded-xl border border-slate-300 shadow-lg"
            />
            <p className="mt-3 text-xs font-semibold text-muted">
              Output: {width}&times;{height} px
              {actualSize !== null ? ` • ${(actualSize / 1024).toFixed(1)} KB` : ''}
            </p>
          </div>

          {/* Right Settings Panel */}
          <div className="flex flex-col justify-between border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950">
            <div className="space-y-4">
              <div>
                <label className="text-[11px] font-semibold text-muted">Dimension Presets (px)</label>
                <div className="mt-1 grid grid-cols-3 gap-1.5">
                  {DIM_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setWidth(p.w);
                        setHeight(p.h);
                      }}
                      className={`rounded-lg border py-1.5 text-xs font-semibold ${
                        width === p.w && height === p.h
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={20}
                    max={2000}
                    value={width}
                    onChange={(e) => setWidth(Math.max(20, Number(e.target.value) || 20))}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                  />
                  <input
                    type="number"
                    min={20}
                    max={2000}
                    value={height}
                    onChange={(e) => setHeight(Math.max(20, Number(e.target.value) || 20))}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                <label className="flex items-center justify-between text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5">
                    <Eraser className="h-3.5 w-3.5 text-[#2563EB]" />
                    Auto Clean Paper Background
                  </span>
                  <input
                    type="checkbox"
                    checked={autoClean}
                    onChange={(e) => setAutoClean(e.target.checked)}
                  />
                </label>
                {autoClean && (
                  <input
                    type="range"
                    min={100}
                    max={235}
                    value={cleanThreshold}
                    onChange={(e) => setCleanThreshold(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                )}
              </div>

              <div className="grid grid-cols-3 gap-1.5 border-t border-slate-100 pt-3">
                {(['original', 'black', 'blue'] as const).map((ink) => (
                  <button
                    key={ink}
                    type="button"
                    onClick={() => setInkMode(ink)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold capitalize ${
                      inkMode === ink ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                    }`}
                  >
                    {ink} Ink
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4">
              <div className="grid grid-cols-2 gap-1.5">
                {(['image/jpeg', 'image/png'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      setFormat(f);
                      if (f === 'image/png') setBgMode('transparent');
                      else setBgMode('white');
                    }}
                    className={`rounded-lg border py-1.5 text-xs font-bold uppercase ${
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
                    { label: '10KB', v: 10 },
                    { label: '20KB', v: 20 },
                    { label: '50KB', v: 50 },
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
                onClick={handleDownload}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] py-3 text-xs font-bold text-white shadow-md hover:shadow-lg"
              >
                <Download className="h-4 w-4" />
                <span>Download Signature</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
