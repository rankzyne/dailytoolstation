'use client';

import React, { useState, useRef } from 'react';
import JSZip from 'jszip';
import { Upload, Download, RotateCcw, Archive, AlertTriangle, Trash2 } from 'lucide-react';

interface CompressedItem {
  id: string;
  file: File;
  origWidth: number;
  origHeight: number;
  compWidth: number;
  compHeight: number;
  compBlob: Blob | null;
  compUrl: string;
  targetMissed: boolean;
}

const TARGET_PRESETS_KB = [20, 50, 100, 200, 500, 1024];

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export function ImageCompressorTool() {
  const [items, setItems] = useState<CompressedItem[]>([]);
  const [mode, setMode] = useState<'quality' | 'target'>('quality');
  const [quality, setQuality] = useState<number>(75);
  const [targetKb, setTargetKb] = useState<number>(100);
  const [maxDimension, setMaxDimension] = useState<number>(0); // 0 = preserve
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp' | 'image/png'>('image/jpeg');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressSingle = async (
    file: File,
    qMode: 'quality' | 'target',
    qVal: number,
    tKb: number,
    maxDim: number,
    fmt: 'image/jpeg' | 'image/webp' | 'image/png'
  ): Promise<CompressedItem> => {
    const objUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new window.Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = objUrl;
    });
    URL.revokeObjectURL(objUrl);

    let w = img.width;
    let h = img.height;
    if (maxDim > 0 && Math.max(w, h) > maxDim) {
      const scale = maxDim / Math.max(w, h);
      w = Math.round(w * scale);
      h = Math.round(h * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return {
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        file,
        origWidth: img.width,
        origHeight: img.height,
        compWidth: w,
        compHeight: h,
        compBlob: null,
        compUrl: '',
        targetMissed: false,
      };
    }

    if (fmt === 'image/jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);

    const toBlobAsync = (q: number) =>
      new Promise<Blob | null>((res) => canvas.toBlob(res, fmt, q));

    let finalBlob: Blob | null = null;
    let targetMissed = false;

    if (qMode === 'quality' || fmt === 'image/png') {
      finalBlob = await toBlobAsync(qVal / 100);
      if (qMode === 'target' && finalBlob && finalBlob.size > tKb * 1024) {
        targetMissed = true;
      }
    } else {
      // Iterative binary search for target KB
      const targetBytes = tKb * 1024;
      let low = 0.05;
      let high = 0.98;
      let bestBlob: Blob | null = null;

      for (let step = 0; step < 7; step++) {
        const mid = (low + high) / 2;
        const b = await toBlobAsync(mid);
        if (!b) break;
        if (b.size <= targetBytes) {
          bestBlob = b;
          low = mid;
        } else {
          high = mid;
        }
      }

      if (!bestBlob) {
        bestBlob = await toBlobAsync(0.05);
        if (bestBlob && bestBlob.size > targetBytes) {
          targetMissed = true;
        }
      }
      finalBlob = bestBlob;
    }

    return {
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      origWidth: img.width,
      origHeight: img.height,
      compWidth: w,
      compHeight: h,
      compBlob: finalBlob,
      compUrl: finalBlob ? URL.createObjectURL(finalBlob) : '',
      targetMissed,
    };
  };

  const processBatch = async (
    files: File[],
    qMode = mode,
    qVal = quality,
    tKb = targetKb,
    maxDim = maxDimension,
    fmt = format
  ) => {
    if (files.length === 0) return;
    setIsProcessing(true);
    const results: CompressedItem[] = [];
    for (const f of files) {
      const res = await compressSingle(f, qMode, qVal, tKb, maxDim, fmt);
      results.push(res);
    }
    setItems(results);
    setIsProcessing(false);
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const valid = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (valid.length > 0) {
      processBatch(valid);
    }
  };

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    const ext = format === 'image/webp' ? 'webp' : format === 'image/png' ? 'png' : 'jpg';
    items.forEach((item) => {
      if (item.compBlob) {
        zip.file(`compressed-${item.file.name.replace(/\.[^.]+$/, '')}.${ext}`, item.compBlob);
      }
    });
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dailytoolstation-compressed-images.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  const ext = format === 'image/webp' ? 'webp' : format === 'image/png' ? 'png' : 'jpg';

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <Upload className="h-6 w-6" />
        </div>
        <p className="font-heading text-base font-bold text-[#0F172A] dark:text-white">
          Drag &amp; drop single or multiple images to compress
        </p>
        <p className="mt-1 text-xs text-muted">
          Supports JPG, PNG, WebP &middot; Quality &amp; Target KB modes &middot; Batch ZIP export
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
        />
      </div>

      {items.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Settings */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-[#0F172A] dark:text-white">
                Compression Settings
              </h3>
              <button
                type="button"
                onClick={() => setItems([])}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-heading"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMode('quality');
                  processBatch(items.map((i) => i.file), 'quality', quality, targetKb, maxDimension, format);
                }}
                className={`rounded-xl border py-2 text-xs font-semibold ${
                  mode === 'quality'
                    ? 'border-primary bg-surface-blue text-primary'
                    : 'border-slate-200 text-body'
                }`}
              >
                Quality Slider
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('target');
                  processBatch(items.map((i) => i.file), 'target', quality, targetKb, maxDimension, format);
                }}
                className={`rounded-xl border py-2 text-xs font-semibold ${
                  mode === 'target'
                    ? 'border-primary bg-surface-blue text-primary'
                    : 'border-slate-200 text-body'
                }`}
              >
                Target Size (KB)
              </button>
            </div>

            {mode === 'quality' ? (
              <div>
                <div className="mb-1 flex justify-between text-xs font-semibold">
                  <span>Quality</span>
                  <span className="text-primary">{quality}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={quality}
                  onChange={(e) => {
                    const q = Number(e.target.value);
                    setQuality(q);
                    processBatch(items.map((i) => i.file), 'quality', q, targetKb, maxDimension, format);
                  }}
                  className="w-full accent-primary"
                />
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-muted">Target Size (KB)</label>
                <input
                  type="number"
                  min={5}
                  max={10240}
                  value={targetKb}
                  onChange={(e) => setTargetKb(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_PRESETS_KB.map((kb) => (
                    <button
                      key={kb}
                      type="button"
                      onClick={() => {
                        setTargetKb(kb);
                        processBatch(items.map((i) => i.file), 'target', quality, kb, maxDimension, format);
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                        targetKb === kb ? 'border-primary bg-surface-blue text-primary' : 'border-slate-200'
                      }`}
                    >
                      {kb >= 1024 ? '1MB' : `${kb}KB`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">
                Max Dimension (0 = Preserve Original)
              </label>
              <select
                value={maxDimension}
                onChange={(e) => {
                  const dim = Number(e.target.value);
                  setMaxDimension(dim);
                  processBatch(items.map((i) => i.file), mode, quality, targetKb, dim, format);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value={0}>Preserve Original Dimensions</option>
                <option value={1920}>Max 1920px (Full HD)</option>
                <option value={1280}>Max 1280px (HD)</option>
                <option value={800}>Max 800px (Web)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">Output Format</label>
              <div className="grid grid-cols-3 gap-2">
                {(['image/jpeg', 'image/webp', 'image/png'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => {
                      setFormat(fmt);
                      processBatch(items.map((i) => i.file), mode, quality, targetKb, maxDimension, fmt);
                    }}
                    className={`rounded-xl border py-1.5 text-xs font-semibold ${
                      format === fmt ? 'border-primary bg-surface-blue text-primary' : 'border-slate-200'
                    }`}
                  >
                    {fmt === 'image/jpeg' ? 'JPG' : fmt === 'image/webp' ? 'WebP' : 'PNG'}
                  </button>
                ))}
              </div>
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={handleDownloadZip}
                disabled={isProcessing}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white hover:bg-primary-hover disabled:opacity-50"
              >
                <Archive className="h-4 w-4" />
                <span>Download All ({items.length}) as ZIP</span>
              </button>
            )}
          </div>

          {/* Results List */}
          <div className="space-y-3 lg:col-span-8">
            {items.map((item) => {
              const compSize = item.compBlob?.size || 0;
              const pct =
                item.file.size > 0
                  ? Math.round(((item.file.size - compSize) / item.file.size) * 100)
                  : 0;
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center gap-3.5">
                    {item.compUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.compUrl}
                        alt={item.file.name}
                        className="h-14 w-14 rounded-xl border border-slate-200 object-cover"
                      />
                    )}
                    <div>
                      <p className="max-w-[220px] truncate text-sm font-bold text-[#0F172A] dark:text-white">
                        {item.file.name}
                      </p>
                      <p className="text-xs text-muted">
                        {formatBytes(item.file.size)} &rarr;{' '}
                        <span className="font-bold text-emerald-600">{formatBytes(compSize)}</span>{' '}
                        ({pct > 0 ? `-${pct}%` : '0%'}) &middot; {item.compWidth}&times;{item.compHeight}px
                      </p>
                      {item.targetMissed && (
                        <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-amber-600">
                          <AlertTriangle className="h-3 w-3" />
                          Target {targetKb}KB not reached—try reducing Max Dimension or using JPG/WebP.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.compUrl && (
                      <a
                        href={item.compUrl}
                        download={`compressed-${item.file.name.replace(/\.[^.]+$/, '')}.${ext}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-white hover:bg-primary-hover"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                      aria-label="Remove"
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
