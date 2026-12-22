'use client';

import React, { useState, useRef, useEffect } from 'react';
import JSZip from 'jszip';
import {
  Upload,
  Download,
  RotateCcw,
  Archive,
  AlertTriangle,
  Trash2,
  ZoomIn,
  ZoomOut,
  Plus,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

interface CompressedItem {
  id: string;
  file: File;
  origUrl: string;
  origWidth: number;
  origHeight: number;
  compWidth: number;
  compHeight: number;
  compBlob: Blob | null;
  compUrl: string;
  targetMissed: boolean;
}

interface ImageCompressorToolProps {
  customEmptyState?: (
    openFilePicker: () => void,
    handleDrop: (e: React.DragEvent<HTMLDivElement>) => void
  ) => React.ReactNode;
}

const TARGET_PRESETS_KB = [10, 20, 50, 100, 200, 500];

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export function ImageCompressorTool({ customEmptyState }: ImageCompressorToolProps = {}) {
  const [items, setItems] = useState<CompressedItem[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [mode, setMode] = useState<'quality' | 'target'>('quality');
  const [quality, setQuality] = useState<number>(75);
  const [targetKb, setTargetKb] = useState<number>(100);
  const [maxDimension, setMaxDimension] = useState<number>(0);
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp' | 'image/png'>('image/jpeg');
  const [viewMode, setViewMode] = useState<'slider' | 'side' | 'original' | 'compressed'>('slider');
  const [comparePos, setComparePos] = useState<number>(50);
  const [zoom, setZoom] = useState<number>(1);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const processIdRef = useRef<number>(0);

  useEffect(() => {
    if (items.length > 0 && !items.some((i) => i.id === selectedId)) {
      setSelectedId(items[0].id);
    }
  }, [items, selectedId]);

  const compressSingle = async (
    file: File,
    existingOrigUrl: string | null,
    qMode: 'quality' | 'target',
    qVal: number,
    tKb: number,
    maxDim: number,
    fmt: 'image/jpeg' | 'image/webp' | 'image/png'
  ): Promise<CompressedItem> => {
    const origUrl = existingOrigUrl || URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new window.Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = origUrl;
    });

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
        origUrl,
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
      origUrl,
      origWidth: img.width,
      origHeight: img.height,
      compWidth: w,
      compHeight: h,
      compBlob: finalBlob,
      compUrl: finalBlob ? URL.createObjectURL(finalBlob) : '',
      targetMissed,
    };
  };

  const reprocessItems = async (
    currentItems: CompressedItem[],
    qMode = mode,
    qVal = quality,
    tKb = targetKb,
    maxDim = maxDimension,
    fmt = format
  ) => {
    if (currentItems.length === 0) return;
    const runId = ++processIdRef.current;
    setIsProcessing(true);

    const results: CompressedItem[] = [];
    for (const item of currentItems) {
      const res = await compressSingle(item.file, item.origUrl, qMode, qVal, tKb, maxDim, fmt);
      results.push({ ...res, id: item.id });
    }

    if (runId === processIdRef.current) {
      setItems(results);
      setIsProcessing(false);
    }
  };

  const scheduleReprocess = (
    currentItems: CompressedItem[],
    qMode = mode,
    qVal = quality,
    tKb = targetKb,
    maxDim = maxDimension,
    fmt = format
  ) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      reprocessItems(currentItems, qMode, qVal, tKb, maxDim, fmt);
    }, 150);
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    const valid = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) return;

    const runId = ++processIdRef.current;
    setIsProcessing(true);
    const newItems: CompressedItem[] = [];
    for (const f of valid) {
      newItems.push(await compressSingle(f, null, mode, quality, targetKb, maxDimension, format));
    }

    if (runId === processIdRef.current) {
      setItems((prev) => [...prev, ...newItems]);
      if (newItems[0]) setSelectedId(newItems[0].id);
      setIsProcessing(false);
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

  const openFilePicker = () => fileInputRef.current?.click();
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const ext = format === 'image/webp' ? 'webp' : format === 'image/png' ? 'png' : 'jpg';
  const totalOrig = items.reduce((acc, i) => acc + i.file.size, 0);
  const totalComp = items.reduce((acc, i) => acc + (i.compBlob?.size || 0), 0);
  const totalSavedPct =
    totalOrig > 0 ? Math.round(((totalOrig - totalComp) / totalOrig) * 100) : 0;
  const activeItem = items.find((i) => i.id === selectedId) || items[0];

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
      />

      {items.length === 0 ? (
        customEmptyState ? (
          customEmptyState(openFilePicker, handleDrop)
        ) : (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={openFilePicker}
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
          </div>
        )
      ) : (
        <div className="space-y-6">
          {/* Workspace Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] dark:text-white">
                Compress Your Images ({items.length})
              </h2>
              <p className="text-sm text-muted">
                Adjust quality, target KB, and compare before &amp; after in real time.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={openFilePicker}
                className="inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-surface-blue px-4 py-2 text-xs font-bold text-primary hover:bg-blue-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Add More Images
              </button>
              <button
                type="button"
                onClick={() => {
                  setItems([]);
                  setSelectedId('');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-muted hover:bg-slate-100 hover:text-heading dark:border-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset All
              </button>
            </div>
          </div>

          {/* 3 Live Compression Statistics Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total Original Size
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#0F172A] dark:text-white">
                {formatBytes(totalOrig)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total Compressed Size
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold text-[#2563EB]">
                {isProcessing ? 'Processing...' : formatBytes(totalComp)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total Space Saved
              </p>
              <p
                className={`mt-1 font-heading text-2xl font-extrabold ${
                  totalSavedPct > 0 ? 'text-[#16A34A]' : 'text-amber-600'
                }`}
              >
                {totalSavedPct > 0 ? `${totalSavedPct}%` : '0%'}
              </p>
            </div>
          </div>

          {/* 2-Column Workspace: Left 33% Settings | Right 67% Large Preview */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Settings Panel */}
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-[#0F172A] dark:text-white">
                  Compression Settings
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setMode('quality');
                    setQuality(75);
                    setMaxDimension(0);
                    setFormat('image/jpeg');
                    reprocessItems(items, 'quality', 75, targetKb, 0, 'image/jpeg');
                  }}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Reset Settings
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode('quality');
                    reprocessItems(items, 'quality', quality, targetKb, maxDimension, format);
                  }}
                  className={`rounded-xl border py-2 text-xs font-bold ${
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
                    reprocessItems(items, 'target', quality, targetKb, maxDimension, format);
                  }}
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    mode === 'target'
                      ? 'border-primary bg-surface-blue text-primary'
                      : 'border-slate-200 text-body'
                  }`}
                >
                  Target Size (KB)
                </button>
              </div>

              {mode === 'quality' ? (
                <div className="space-y-3">
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span>Image Quality</span>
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
                        scheduleReprocess(items, 'quality', q, targetKb, maxDimension, format);
                      }}
                      className="w-full accent-primary"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: 'Low', val: 45 },
                      { label: 'Balanced', val: 75 },
                      { label: 'High', val: 90 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          setQuality(p.val);
                          reprocessItems(items, 'quality', p.val, targetKb, maxDimension, format);
                        }}
                        className={`rounded-lg border py-1.5 text-xs font-semibold ${
                          quality === p.val ? 'border-primary bg-surface-blue text-primary' : 'border-slate-200'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-muted">Target Size (KB)</label>
                  <input
                    type="number"
                    min={5}
                    max={10240}
                    value={targetKb}
                    onChange={(e) => {
                      const kb = Number(e.target.value);
                      setTargetKb(kb);
                      scheduleReprocess(items, 'target', quality, kb, maxDimension, format);
                    }}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold dark:border-slate-700 dark:bg-slate-800"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {TARGET_PRESETS_KB.map((kb) => (
                      <button
                        key={kb}
                        type="button"
                        onClick={() => {
                          setTargetKb(kb);
                          reprocessItems(items, 'target', quality, kb, maxDimension, format);
                        }}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                          targetKb === kb ? 'border-primary bg-surface-blue text-primary' : 'border-slate-200'
                        }`}
                      >
                        {kb}KB
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Output Format</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['image/jpeg', 'image/webp', 'image/png'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => {
                        setFormat(fmt);
                        reprocessItems(items, mode, quality, targetKb, maxDimension, fmt);
                      }}
                      className={`rounded-xl border py-1.5 text-xs font-bold ${
                        format === fmt ? 'border-primary bg-surface-blue text-primary' : 'border-slate-200'
                      }`}
                    >
                      {fmt === 'image/jpeg' ? 'JPG' : fmt === 'image/webp' ? 'WebP' : 'PNG'}
                    </button>
                  ))}
                </div>
                {format === 'image/png' && (
                  <p className="mt-1.5 text-[11px] text-amber-600">
                    Note: PNG is lossless; for maximum file size reduction, use JPG or WebP.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">
                  Image Dimensions
                </label>
                <select
                  value={maxDimension}
                  onChange={(e) => {
                    const dim = Number(e.target.value);
                    setMaxDimension(dim);
                    reprocessItems(items, mode, quality, targetKb, dim, format);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value={0}>Preserve Original Dimensions</option>
                  <option value={1920}>Max 1920px (Full HD)</option>
                  <option value={1280}>Max 1280px (HD)</option>
                  <option value={800}>Max 800px (Web)</option>
                </select>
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

            {/* Right Large Before-and-After Preview */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900/60">
              {/* Preview Toolbar */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'slider', label: 'Slider' },
                      { id: 'side', label: 'Side-by-Side' },
                      { id: 'original', label: 'Original' },
                      { id: 'compressed', label: 'Compressed' },
                    ] as const
                  ).map((vm) => (
                    <button
                      key={vm.id}
                      type="button"
                      onClick={() => setViewMode(vm.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        viewMode === vm.id
                          ? 'bg-primary text-white'
                          : 'bg-white text-body hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {vm.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                    aria-label="Zoom out"
                    className="rounded-lg border border-slate-200 bg-white p-1.5 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-1.5 text-xs font-bold text-muted">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                    aria-label="Zoom in"
                    className="rounded-lg border border-slate-200 bg-white p-1.5 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Large Preview Canvas */}
              {activeItem && (
                <div className="relative flex min-h-[360px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-[linear-gradient(45deg,#e2e8f0_25%,transparent_25%),linear-gradient(-45deg,#e2e8f0_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e2e8f0_75%),linear-gradient(-45deg,transparent_75%,#e2e8f0_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0] p-4 dark:border-slate-700">
                  {viewMode === 'side' ? (
                    <div className="grid w-full grid-cols-2 gap-4">
                      <div className="text-center">
                        <span className="mb-1 inline-block rounded bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold text-white">
                          Original ({formatBytes(activeItem.file.size)})
                        </span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeItem.origUrl}
                          alt="Original"
                          className="mx-auto max-h-[320px] rounded-lg object-contain"
                        />
                      </div>
                      <div className="text-center">
                        <span className="mb-1 inline-block rounded bg-primary px-2 py-0.5 text-[10px] font-bold text-white">
                          Compressed ({formatBytes(activeItem.compBlob?.size || 0)})
                        </span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeItem.compUrl || activeItem.origUrl}
                          alt="Compressed"
                          className="mx-auto max-h-[320px] rounded-lg object-contain"
                        />
                      </div>
                    </div>
                  ) : (
                    <div
                      className="relative max-h-[360px] transition-transform duration-150"
                      style={{ transform: `scale(${zoom})` }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          viewMode === 'original'
                            ? activeItem.origUrl
                            : activeItem.compUrl || activeItem.origUrl
                        }
                        alt={activeItem.file.name}
                        className="max-h-[360px] rounded-lg object-contain"
                      />
                      {viewMode === 'slider' && activeItem.compUrl && (
                        <div
                          className="pointer-events-none absolute inset-0 overflow-hidden"
                          style={{ clipPath: `inset(0 ${100 - comparePos}% 0 0)` }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={activeItem.origUrl}
                            alt="Original overlay"
                            className="h-full w-full rounded-lg object-contain"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {viewMode === 'slider' && (
                <div className="mt-3 flex items-center justify-center gap-3 text-xs font-semibold text-muted">
                  <span>Original</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={comparePos}
                    onChange={(e) => setComparePos(Number(e.target.value))}
                    aria-label="Before and after comparison slider"
                    className="w-48 accent-primary"
                  />
                  <span>Compressed</span>
                </div>
              )}

              {/* Detailed Results & Primary Download */}
              {activeItem && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <div>
                    <p className="max-w-[260px] truncate text-sm font-bold text-[#0F172A] dark:text-white">
                      {activeItem.file.name}
                    </p>
                    <p className="text-xs text-muted">
                      {formatBytes(activeItem.file.size)} &rarr;{' '}
                      <span className="font-bold text-[#16A34A]">
                        {formatBytes(activeItem.compBlob?.size || 0)}
                      </span>{' '}
                      &middot; {activeItem.compWidth}&times;{activeItem.compHeight}px &middot;{' '}
                      {ext.toUpperCase()}
                    </p>
                    {activeItem.targetMissed && (
                      <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-amber-600">
                        <AlertTriangle className="h-3 w-3" />
                        Target {targetKb}KB not reached—try reducing dimensions or using JPG/WebP.
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isProcessing ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Compressing...
                      </span>
                    ) : (
                      activeItem.compUrl && (
                        <a
                          href={activeItem.compUrl}
                          download={`compressed-${activeItem.file.name.replace(/\.[^.]+$/, '')}.${ext}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-primary-hover"
                        >
                          <Download className="h-4 w-4" />
                          Download Compressed Image
                        </a>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Compact Thumbnail Gallery for Multiple Images */}
          {items.length > 1 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">
                Uploaded Images ({items.length}) — Click to Preview
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((item) => {
                  const isSelected = item.id === activeItem?.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-2.5 transition-colors ${
                        isSelected
                          ? 'border-primary bg-surface-blue/50'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.compUrl || item.origUrl}
                          alt={item.file.name}
                          className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#0F172A] dark:text-white">
                            {item.file.name}
                          </p>
                          <p className="text-[11px] text-muted">
                            {formatBytes(item.file.size)} &rarr;{' '}
                            <span className="font-semibold text-[#16A34A]">
                              {formatBytes(item.compBlob?.size || 0)}
                            </span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setItems((prev) => prev.filter((x) => x.id !== item.id));
                        }}
                        aria-label="Remove image"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-muted">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
            <span>Your images are processed privately in your browser.</span>
          </div>
        </div>
      )}
    </div>
  );
}
