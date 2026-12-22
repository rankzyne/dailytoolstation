'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload,
  Download,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  ImagePlus,
  Loader2,
  AlertCircle,
} from 'lucide-react';

type BgMode =
  | 'transparent'
  | 'white'
  | 'black'
  | 'blue'
  | 'red'
  | 'custom'
  | 'image'
  | 'blur';

type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>('');
  const [foregroundUrl, setForegroundUrl] = useState<string>('');
  const [composedUrl, setComposedUrl] = useState<string>('');
  const [bgMode, setBgMode] = useState<BgMode>('transparent');
  const [customColor, setCustomColor] = useState<string>('#2563EB');
  const [bgImageUrl, setBgImageUrl] = useState<string>('');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('image/png');
  const [comparePos, setComparePos] = useState<number>(50);
  const [zoom, setZoom] = useState<number>(1);
  const [statusText, setStatusText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  const runAiRemoval = useCallback(async (selectedFile: File) => {
    setIsProcessing(true);
    setErrorMsg('');
    setStatusText('Loading AI model...');

    try {
      const { removeBackground } = await import('@imgly/background-removal');

      setStatusText('Analyzing image...');
      const resultBlob = await removeBackground(selectedFile, {
        progress: (key: string, current: number, total: number) => {
          if (key.includes('fetch')) {
            setStatusText(
              total > 0
                ? `Loading AI model (${Math.round((current / total) * 100)}%)...`
                : 'Loading AI model...'
            );
          } else if (key.includes('compute')) {
            setStatusText('Removing background...');
          }
        },
      });

      setStatusText('Preparing result...');
      const fgUrl = URL.createObjectURL(resultBlob);
      setForegroundUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return fgUrl;
      });
      setStatusText('Processing completed');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `Background removal failed: ${err.message}`
          : 'Background removal failed. Please try another image.'
      );
      setStatusText('');
    } finally {
      setIsProcessing(false);
    }
  }, []);

  // Composite foreground mask with selected background without rerunning AI
  useEffect(() => {
    if (!foregroundUrl) return;

    let cancelled = false;
    const fgImg = new window.Image();
    fgImg.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      canvas.width = fgImg.width;
      canvas.height = fgImg.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const finishExport = () => {
        ctx.drawImage(fgImg, 0, 0);
        const fmt = bgMode === 'transparent' && exportFormat === 'image/jpeg'
          ? 'image/png'
          : exportFormat;
        canvas.toBlob(
          (blob) => {
            if (blob && !cancelled) {
              setComposedUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return URL.createObjectURL(blob);
              });
            }
          },
          fmt,
          0.95
        );
      };

      if (bgMode === 'transparent') {
        finishExport();
      } else if (bgMode === 'white') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        finishExport();
      } else if (bgMode === 'black') {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        finishExport();
      } else if (bgMode === 'blue') {
        ctx.fillStyle = '#2563EB';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        finishExport();
      } else if (bgMode === 'red') {
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        finishExport();
      } else if (bgMode === 'custom') {
        ctx.fillStyle = customColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        finishExport();
      } else if (bgMode === 'blur' && originalUrl) {
        const origImg = new window.Image();
        origImg.onload = () => {
          if (cancelled) return;
          ctx.filter = 'blur(16px)';
          ctx.drawImage(origImg, 0, 0, canvas.width, canvas.height);
          ctx.filter = 'none';
          finishExport();
        };
        origImg.src = originalUrl;
      } else if (bgMode === 'image' && bgImageUrl) {
        const bgImg = new window.Image();
        bgImg.onload = () => {
          if (cancelled) return;
          const scale = Math.max(canvas.width / bgImg.width, canvas.height / bgImg.height);
          const dw = bgImg.width * scale;
          const dh = bgImg.height * scale;
          ctx.drawImage(bgImg, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh);
          finishExport();
        };
        bgImg.src = bgImageUrl;
      } else {
        finishExport();
      }
    };
    fgImg.src = foregroundUrl;

    return () => {
      cancelled = true;
    };
  }, [foregroundUrl, bgMode, customColor, bgImageUrl, originalUrl, exportFormat]);

  const handleFile = (selected: File) => {
    setFile(selected);
    setForegroundUrl('');
    setComposedUrl('');
    setZoom(1);
    setComparePos(50);
    const objUrl = URL.createObjectURL(selected);
    setOriginalUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objUrl;
    });
    runAiRemoval(selected);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && dropped.type.startsWith('image/')) {
      handleFile(dropped);
    }
  };

  const ext =
    exportFormat === 'image/jpeg' && bgMode !== 'transparent'
      ? 'jpg'
      : exportFormat === 'image/webp'
        ? 'webp'
        : 'png';

  return (
    <div className="space-y-6">
      {!file ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-16 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
            <Upload className="h-7 w-7" />
          </div>
          <p className="font-heading text-lg font-bold text-[#0F172A] dark:text-white">
            Drag &amp; drop or click to upload an image
          </p>
          <p className="mt-1 text-sm text-muted">
            AI-powered subject segmentation &middot; 100% browser-side &amp; private
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
            className="hidden"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controls Panel */}
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-[#0F172A] dark:text-white">
                AI Background Studio
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => file && runAiRemoval(file)}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-body hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300"
                >
                  <RefreshCw className="h-3 w-3" />
                  Reprocess
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setForegroundUrl('');
                    setComposedUrl('');
                    setErrorMsg('');
                    setStatusText('');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-muted hover:text-heading dark:border-slate-700"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              </div>
            </div>

            {statusText && (
              <div className="flex items-center gap-2 rounded-xl bg-surface-blue/70 px-3.5 py-2.5 text-xs font-semibold text-primary dark:bg-blue-950/40 dark:text-blue-400">
                {isProcessing && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{statusText}</span>
              </div>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Background Options */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted">
                Background Replacement
              </label>
              <div className="grid grid-cols-4 gap-2">
                {(['transparent', 'white', 'black', 'blue', 'red', 'blur', 'custom', 'image'] as BgMode[]).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        if (m === 'image') {
                          bgFileInputRef.current?.click();
                        } else {
                          setBgMode(m);
                        }
                      }}
                      className={`rounded-xl border px-2 py-2 text-xs font-semibold capitalize transition-colors ${
                        bgMode === m
                          ? 'border-primary bg-surface-blue text-primary dark:bg-blue-950/50'
                          : 'border-slate-200 text-body hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {m === 'image' ? 'Photo' : m}
                    </button>
                  )
                )}
              </div>
              <input
                ref={bgFileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    setBgImageUrl(URL.createObjectURL(f));
                    setBgMode('image');
                  }
                }}
                className="hidden"
              />
            </div>

            {bgMode === 'custom' && (
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-muted">Custom Color:</label>
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => setCustomColor(e.target.value)}
                  className="h-9 w-16 cursor-pointer rounded-lg border border-slate-200 p-0.5"
                />
              </div>
            )}

            {/* Export Format */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted">
                Export Format
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'image/png', label: 'PNG (Alpha)' },
                    { id: 'image/jpeg', label: 'JPG' },
                    { id: 'image/webp', label: 'WebP' },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setExportFormat(fmt.id)}
                    className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
                      exportFormat === fmt.id
                        ? 'border-primary bg-surface-blue text-primary dark:bg-blue-950/50'
                        : 'border-slate-200 text-body hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
            </div>

            {composedUrl && !isProcessing && (
              <a
                href={composedUrl}
                download={`dailytoolstation-nobg-${file.name.replace(/\.[^.]+$/, '')}.${ext}`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                <Download className="h-4 w-4" />
                <span>Download {ext.toUpperCase()}</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-body hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              <ImagePlus className="h-4 w-4" />
              <span>Upload New Image</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
              className="hidden"
            />
          </div>

          {/* Preview Panel with Before/After Slider & Zoom */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                <span>Before / After:</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={comparePos}
                  onChange={(e) => setComparePos(Number(e.target.value))}
                  aria-label="Before and after comparison slider"
                  className="w-28 accent-primary"
                />
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                  aria-label="Zoom out"
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-body hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="px-2 text-xs font-semibold text-muted">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                  aria-label="Zoom in"
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-body hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-[linear-gradient(45deg,#e2e8f0_25%,transparent_25%),linear-gradient(-45deg,#e2e8f0_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e2e8f0_75%),linear-gradient(-45deg,transparent_75%,#e2e8f0_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0] dark:border-slate-700">
              {composedUrl ? (
                <div
                  className="relative max-h-[380px] transition-transform duration-150"
                  style={{ transform: `scale(${zoom})` }}
                >
                  {/* Processed After Image */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={composedUrl}
                    alt="AI background removed result"
                    className="max-h-[380px] rounded-lg object-contain"
                  />
                  {/* Original Before Image clipped by comparePos */}
                  {originalUrl && (
                    <div
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={originalUrl}
                        alt="Original image"
                        className="h-full w-full rounded-lg object-contain"
                      />
                    </div>
                  )}
                </div>
              ) : (
                originalUrl && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={originalUrl}
                    alt="Original preview"
                    className="max-h-[380px] rounded-lg object-contain opacity-60"
                  />
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
