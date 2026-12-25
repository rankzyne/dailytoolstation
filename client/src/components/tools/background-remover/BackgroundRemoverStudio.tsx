'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getAiServiceUrl,
  removeBackgroundInBrowser,
  shouldTryAiService,
} from '@/lib/browserAiFallback';
import {
  Cpu,
  Eraser,
  Paintbrush,
  Wand2,
  Image as ImageIcon,
  Layers,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
  Download,
  Archive,
  Plus,
  Trash2,
  Loader2,
  RefreshCw,
  SplitSquareHorizontal,
  AlertCircle,
} from 'lucide-react';
import {
  createDefaultBgState,
  type BgEditState,
  type BgImageItem,
  type BgToolTab,
  type ExportFormat,
} from './types';

const TOOLBAR_ITEMS: { id: BgToolTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'ai', label: 'AI Remove', icon: Cpu },
  { id: 'erase', label: 'Erase', icon: Eraser },
  { id: 'restore', label: 'Restore', icon: Paintbrush },
  { id: 'refine', label: 'Edge Refine', icon: Wand2 },
  { id: 'background', label: 'Background', icon: ImageIcon },
  { id: 'shadow', label: 'Shadow', icon: Layers },
  { id: 'adjust', label: 'Adjust', icon: SlidersHorizontal },
];

const SOLID_PRESETS = ['#FFFFFF', '#0F172A', '#2563EB', '#EF4444', '#10B981', '#F59E0B'];

interface Props {
  initialFiles: File[];
  onResetAll: () => void;
}

export function BackgroundRemoverStudio({ initialFiles, onResetAll }: Props) {
  const [items, setItems] = useState<BgImageItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<BgToolTab>('background');
  const [viewMode, setViewMode] = useState<'edit' | 'compare'>('edit');
  const [comparePos, setComparePos] = useState<number>(50);
  const [zoom, setZoom] = useState<number>(1);
  const [aiModel, setAiModel] = useState<'isnet_quint8' | 'isnet_fp16'>('isnet_quint8');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const addMoreRef = useRef<HTMLInputElement>(null);
  const bgFileRef = useRef<HTMLInputElement>(null);
  const liveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedKeysRef = useRef<Set<string>>(new Set());
  const origImgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const fgCanvasCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const bgImgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const isPaintingRef = useRef<boolean>(false);
  const paintRafRef = useRef<number | null>(null);
  const activeJobsRef = useRef<Map<string, AbortController>>(new Map());

  const activeItem = useMemo(
    () => items.find((it) => it.id === activeId) ?? items[0] ?? null,
    [items, activeId]
  );

  const cancelAiSegmentation = useCallback((itemId: string) => {
    const controller = activeJobsRef.current.get(itemId);
    if (controller) {
      controller.abort();
      activeJobsRef.current.delete(itemId);
    }
    setItems((prev) =>
      prev.map((it) =>
        it.id === itemId ? { ...it, status: 'idle', statusText: 'Cancelled', errorMsg: '' } : it
      )
    );
  }, []);

  const runAiSegmentation = useCallback(
    async (itemId: string, file: File, _modelType: 'isnet_quint8' | 'isnet_fp16') => {
      const prevController = activeJobsRef.current.get(itemId);
      if (prevController) prevController.abort();

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000);
      activeJobsRef.current.set(itemId, controller);

      setItems((prev) =>
        prev.map((it) =>
          it.id === itemId
            ? { ...it, status: 'processing', statusText: 'Removing background...', errorMsg: '' }
            : it
        )
      );

      try {
        // Downscale oversized images to max 1200px before upload for fast inference
        let uploadBlob: Blob = file;
        const origImg = origImgCacheRef.current.get(itemId);
        if (origImg && Math.max(origImg.naturalWidth, origImg.naturalHeight) > 1200) {
          const scale = 1200 / Math.max(origImg.naturalWidth, origImg.naturalHeight);
          const tmp = document.createElement('canvas');
          tmp.width = Math.round(origImg.naturalWidth * scale);
          tmp.height = Math.round(origImg.naturalHeight * scale);
          const tCtx = tmp.getContext('2d');
          if (tCtx) {
            tCtx.drawImage(origImg, 0, 0, tmp.width, tmp.height);
            const scaled = await new Promise<Blob | null>((r) => tmp.toBlob(r, 'image/jpeg', 0.9));
            if (scaled) uploadBlob = scaled;
          }
        }

        let resultBlob: Blob | null = null;

        if (shouldTryAiService()) {
          try {
            const formData = new FormData();
            formData.append('file', uploadBlob, file.name);
            const aiUrl = getAiServiceUrl();
            const res = await fetch(`${aiUrl}/remove-bg`, {
              method: 'POST',
              body: formData,
              signal: controller.signal,
            });
            if (res.ok) {
              resultBlob = await res.blob();
            }
          } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') throw err;
          }
        }

        clearTimeout(timeoutId);
        activeJobsRef.current.delete(itemId);

        if (!resultBlob) {
          resultBlob = await removeBackgroundInBrowser(uploadBlob);
        }
        const fgUrl = URL.createObjectURL(resultBlob);
        const fgImg = new window.Image();
        fgImg.onload = () => {
          const c = document.createElement('canvas');
          c.width = fgImg.naturalWidth;
          c.height = fgImg.naturalHeight;
          const ctx = c.getContext('2d');
          if (ctx) ctx.drawImage(fgImg, 0, 0);
          fgCanvasCacheRef.current.set(itemId, c);
          URL.revokeObjectURL(fgUrl);

          setItems((prev) =>
            prev.map((it) =>
              it.id === itemId ? { ...it, status: 'done', statusText: 'Ready' } : it
            )
          );
        };
        fgImg.onerror = () => {
          URL.revokeObjectURL(fgUrl);
          setItems((prev) =>
            prev.map((it) =>
              it.id === itemId
                ? { ...it, status: 'error', statusText: '', errorMsg: 'Failed to decode AI output.' }
                : it
            )
          );
        };
        fgImg.src = fgUrl;
      } catch (err) {
        clearTimeout(timeoutId);
        activeJobsRef.current.delete(itemId);
        if (err instanceof DOMException && err.name === 'AbortError') {
          setItems((prev) =>
            prev.map((it) =>
              it.id === itemId
                ? { ...it, status: 'error', statusText: '', errorMsg: 'Cancelled or timed out.' }
                : it
            )
          );
          return;
        }
        const msg = err instanceof Error ? err.message : 'AI segmentation failed.';
        setItems((prev) =>
          prev.map((it) =>
            it.id === itemId ? { ...it, status: 'error', statusText: '', errorMsg: msg } : it
          )
        );
      }
    },
    []
  );

  const loadFiles = useCallback(
    (fileList: File[]) => {
      fileList.forEach((file) => {
        if (!file.type.startsWith('image/')) return;
        const id = `${file.name}-${file.size}-${file.type}-${file.lastModified}`;
        if (loadedKeysRef.current.has(id)) return;
        loadedKeysRef.current.add(id);

        const objUrl = URL.createObjectURL(file);
        const img = new window.Image();
        img.onload = () => {
          origImgCacheRef.current.set(id, img);
          const newItem: BgImageItem = {
            id,
            file,
            name: file.name,
            originalUrl: objUrl,
            origW: img.naturalWidth,
            origH: img.naturalHeight,
            size: file.size,
            status: 'idle',
            statusText: '',
            errorMsg: '',
            state: createDefaultBgState(file.name),
          };
          setItems((prev) => (prev.some((x) => x.id === id) ? prev : [...prev, newItem]));
          setActiveId((prev) => prev || id);
          runAiSegmentation(id, file, aiModel);
        };
        img.onerror = () => {
          loadedKeysRef.current.delete(id);
          URL.revokeObjectURL(objUrl);
        };
        img.src = objUrl;
      });
    },
    [aiModel, runAiSegmentation]
  );

  useEffect(() => {
    if (initialFiles.length > 0) {
      loadFiles(initialFiles);
    }
    return () => {
      setItems((prev) => {
        prev.forEach((it) => URL.revokeObjectURL(it.originalUrl));
        return [];
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateState = useCallback(
    (updater: (prev: BgEditState) => BgEditState) => {
      if (!activeItem) return;
      setItems((prev) =>
        prev.map((it) => (it.id === activeItem.id ? { ...it, state: updater(it.state) } : it))
      );
    },
    [activeItem]
  );

  // Composite foreground + background onto target canvas
  const renderComposite = useCallback(
    (item: BgImageItem, targetCanvas: HTMLCanvasElement, maxDim?: number) => {
      const origImg = origImgCacheRef.current.get(item.id);
      const fgCanvas = fgCanvasCacheRef.current.get(item.id);
      if (!origImg) return;

      const srcW = item.origW;
      const srcH = item.origH;
      const scale = maxDim && Math.max(srcW, srcH) > maxDim ? maxDim / Math.max(srcW, srcH) : 1;
      const w = Math.max(1, Math.round(srcW * scale));
      const h = Math.max(1, Math.round(srcH * scale));

      if (targetCanvas.width !== w) targetCanvas.width = w;
      if (targetCanvas.height !== h) targetCanvas.height = h;
      const ctx = targetCanvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, w, h);
      const st = item.state;

      // 1. Background
      if (st.bgMode === 'solid') {
        ctx.fillStyle = st.solidColor;
        ctx.fillRect(0, 0, w, h);
      } else if (st.bgMode === 'gradient') {
        const rad = (st.gradAngle * Math.PI) / 180;
        const x1 = w / 2 - (Math.cos(rad) * w) / 2;
        const y1 = h / 2 - (Math.sin(rad) * h) / 2;
        const x2 = w / 2 + (Math.cos(rad) * w) / 2;
        const y2 = h / 2 + (Math.sin(rad) * h) / 2;
        const grad = ctx.createLinearGradient(x1, y1, x2, y2);
        grad.addColorStop(0, st.gradColor1);
        grad.addColorStop(1, st.gradColor2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      } else if (st.bgMode === 'blur') {
        ctx.save();
        ctx.filter = `blur(${Math.round(st.bgBlur * scale)}px)`;
        ctx.drawImage(origImg, 0, 0, w, h);
        ctx.restore();
      } else if (st.bgMode === 'image' && st.bgImageUrl) {
        const bgImg = bgImgCacheRef.current.get(st.bgImageUrl);
        if (bgImg) {
          ctx.drawImage(bgImg, 0, 0, w, h);
        }
      } else if (st.format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
      }

      // 2. Foreground subject (or original if AI not done yet)
      const subject = fgCanvas ?? origImg;
      ctx.save();
      if (st.shadowEnabled && fgCanvas) {
        ctx.shadowColor = st.shadowColor;
        ctx.shadowBlur = st.shadowBlur * scale;
        ctx.shadowOffsetX = st.shadowOffsetX * scale;
        ctx.shadowOffsetY = st.shadowOffsetY * scale;
      }
      const filters: string[] = [];
      if (st.brightness !== 100) filters.push(`brightness(${st.brightness}%)`);
      if (st.contrast !== 100) filters.push(`contrast(${st.contrast}%)`);
      if (st.saturation !== 100) filters.push(`saturate(${st.saturation}%)`);
      if (st.edgeFeather > 0) filters.push(`blur(${(st.edgeFeather * scale * 0.4).toFixed(1)}px)`);
      ctx.filter = filters.length > 0 ? filters.join(' ') : 'none';

      ctx.drawImage(subject, 0, 0, w, h);
      ctx.restore();
    },
    []
  );

  // Render live preview via rAF
  useEffect(() => {
    if (!activeItem || !liveCanvasRef.current) return;
    const raf = requestAnimationFrame(() => {
      if (liveCanvasRef.current) {
        if (paintRafRef.current) cancelAnimationFrame(paintRafRef.current);
        paintRafRef.current = requestAnimationFrame(() => {
          if (liveCanvasRef.current) {
            renderComposite(activeItem, liveCanvasRef.current, 768);
          }
        });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [activeItem, viewMode, renderComposite]);

  // Brush painting on fgCanvasCacheRef
  const paintBrushAt = useCallback(
    (clientX: number, clientY: number) => {
      if (!activeItem || !liveCanvasRef.current) return;
      if (activeTab !== 'erase' && activeTab !== 'restore') return;
      const fgCanvas = fgCanvasCacheRef.current.get(activeItem.id);
      const origImg = origImgCacheRef.current.get(activeItem.id);
      if (!fgCanvas || !origImg) return;

      const rect = liveCanvasRef.current.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * fgCanvas.width;
      const y = ((clientY - rect.top) / rect.height) * fgCanvas.height;
      const radius = (activeItem.state.brushSize / rect.width) * fgCanvas.width;

      const ctx = fgCanvas.getContext('2d');
      if (!ctx) return;

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, Math.max(2, radius), 0, Math.PI * 2);
      ctx.clip();

      if (activeTab === 'erase') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.globalAlpha = activeItem.state.brushOpacity;
        ctx.fillStyle = '#000';
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = activeItem.state.brushOpacity;
        ctx.drawImage(origImg, 0, 0, fgCanvas.width, fgCanvas.height);
      }
      ctx.restore();

      if (liveCanvasRef.current) {
        if (paintRafRef.current) cancelAnimationFrame(paintRafRef.current);
        paintRafRef.current = requestAnimationFrame(() => {
          if (liveCanvasRef.current) {
            renderComposite(activeItem, liveCanvasRef.current, 768);
          }
        });
      }
    },
    [activeItem, activeTab, renderComposite]
  );

  const handleDownloadSingle = async () => {
    if (!activeItem) return;
    setIsExporting(true);
    try {
      const exportCanvas = document.createElement('canvas');
      renderComposite(activeItem, exportCanvas);
      const blob = await new Promise<Blob | null>((res) =>
        exportCanvas.toBlob(
          res,
          activeItem.state.format,
          activeItem.state.format === 'image/png' ? undefined : activeItem.state.quality
        )
      );
      if (!blob) return;
      const ext =
        activeItem.state.format === 'image/jpeg'
          ? 'jpg'
          : activeItem.state.format === 'image/webp'
            ? 'webp'
            : 'png';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeItem.state.filename || 'cutout'}.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadZip = async () => {
    if (items.length === 0) return;
    setIsExporting(true);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      for (const item of items) {
        const exportCanvas = document.createElement('canvas');
        renderComposite(item, exportCanvas);
        const blob = await new Promise<Blob | null>((res) =>
          exportCanvas.toBlob(
            res,
            item.state.format,
            item.state.format === 'image/png' ? undefined : item.state.quality
          )
        );
        if (!blob) continue;
        const ext =
          item.state.format === 'image/jpeg'
            ? 'jpg'
            : item.state.format === 'image/webp'
              ? 'webp'
              : 'png';
        zip.file(`${item.state.filename || item.id}.${ext}`, blob);
      }
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'dailytoolstation-background-removed.zip';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  if (!activeItem) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-sm text-muted">
        Initializing AI Background Studio...
      </div>
    );
  }

  const st = activeItem.state;

  return (
    <div className="mx-auto max-w-[1440px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          {activeItem.status === 'processing' && (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {activeItem.statusText || 'Processing...'}
              </span>
              <button
                type="button"
                onClick={() => cancelAiSegmentation(activeItem.id)}
                className="rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
              >
                Cancel
              </button>
            </div>
          )}
          {activeItem.status === 'error' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
              <AlertCircle className="h-3.5 w-3.5" />
              {activeItem.errorMsg}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-800">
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
              <SplitSquareHorizontal className="h-3.5 w-3.5" />
              <span>Compare</span>
            </button>
          </div>

          <div className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-1 sm:flex">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.25, +(z - 0.15).toFixed(2)))}
              className="p-1 text-slate-600 hover:text-[#2563EB]"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center text-xs font-bold">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, +(z + 0.15).toFixed(2)))}
              className="p-1 text-slate-600 hover:text-[#2563EB]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onResetAll}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={handleDownloadSingle}
            disabled={isExporting || activeItem.status === 'processing'}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-5 py-2 text-xs font-bold text-white shadow-md hover:shadow-lg disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isExporting ? 'Exporting...' : 'Download'}</span>
          </button>
        </div>
      </div>

      {/* 3-Panel Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-[80px_1fr_320px]">
        {/* Left Toolbar */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50/60 p-2 lg:flex-col lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-slate-900/60">
          {TOOLBAR_ITEMS.map((tool) => {
            const Icon = tool.icon;
            const active = activeTab === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveTab(tool.id)}
                className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-2.5 py-2.5 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>

        {/* Center Canvas */}
        <div className="relative flex min-h-[380px] items-center justify-center overflow-hidden bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9),linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9)] bg-[length:20px_20px] bg-[position:0_0,10px_10px] p-4 sm:min-h-[480px] dark:bg-slate-900">
          {viewMode === 'compare' ? (
            <div className="relative max-h-[440px] max-w-full overflow-hidden rounded-xl shadow-xl">
              <canvas
                ref={liveCanvasRef}
                className="block max-h-[440px] max-w-full select-none object-contain"
              />
              <div className="absolute inset-0 overflow-hidden" style={{ width: `${comparePos}%` }}>
                <img
                  src={activeItem.originalUrl}
                  alt="Original"
                  className="block h-full max-h-[440px] max-w-none select-none object-contain"
                />
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={comparePos}
                onChange={(e) => setComparePos(Number(e.target.value))}
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              />
              <div
                className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-white shadow"
                style={{ left: `${comparePos}%` }}
              />
            </div>
          ) : (
            <div style={{ transform: `scale(${zoom})` }} className="transition-transform duration-75">
              <canvas
                ref={liveCanvasRef}
                onPointerDown={(e) => {
                  if (activeTab === 'erase' || activeTab === 'restore') {
                    isPaintingRef.current = true;
                    paintBrushAt(e.clientX, e.clientY);
                  }
                }}
                onPointerMove={(e) => {
                  if (isPaintingRef.current) paintBrushAt(e.clientX, e.clientY);
                }}
                onPointerUp={() => {
                  isPaintingRef.current = false;
                }}
                onPointerLeave={() => {
                  isPaintingRef.current = false;
                }}
                className={`max-h-[430px] max-w-full rounded-lg object-contain shadow-xl ${
                  activeTab === 'erase' || activeTab === 'restore' ? 'cursor-crosshair' : ''
                }`}
              />
            </div>
          )}
        </div>

        {/* Right Context-Sensitive Panel */}
        <div className="flex flex-col justify-between border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              {activeTab} Settings
            </h3>

            {activeTab === 'ai' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAiModel('isnet_quint8')}
                    className={`rounded-lg border py-2 text-xs font-semibold ${
                      aiModel === 'isnet_quint8'
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200'
                    }`}
                  >
                    Fast Mode
                  </button>
                  <button
                    type="button"
                    onClick={() => setAiModel('isnet_fp16')}
                    className={`rounded-lg border py-2 text-xs font-semibold ${
                      aiModel === 'isnet_fp16'
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200'
                    }`}
                  >
                    High Quality
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => runAiSegmentation(activeItem.id, activeItem.file, aiModel)}
                  disabled={activeItem.status === 'processing'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] py-2 text-xs font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Re-run AI Removal</span>
                </button>
              </div>
            )}

            {(activeTab === 'erase' || activeTab === 'restore') && (
              <div className="space-y-3">
                <p className="text-xs text-muted">
                  Paint directly on the image to {activeTab === 'erase' ? 'erase' : 'restore'} areas.
                </p>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Brush Size</span>
                    <span>{st.brushSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={st.brushSize}
                    onChange={(e) => updateState((p) => ({ ...p, brushSize: Number(e.target.value) }))}
                    className="w-full accent-[#2563EB]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Opacity</span>
                    <span>{Math.round(st.brushOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={Math.round(st.brushOpacity * 100)}
                    onChange={(e) =>
                      updateState((p) => ({ ...p, brushOpacity: Number(e.target.value) / 100 }))
                    }
                    className="w-full accent-[#2563EB]"
                  />
                </div>
              </div>
            )}

            {activeTab === 'refine' && (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Edge Feather</span>
                    <span>{st.edgeFeather}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    value={st.edgeFeather}
                    onChange={(e) =>
                      updateState((p) => ({ ...p, edgeFeather: Number(e.target.value) }))
                    }
                    className="w-full accent-[#2563EB]"
                  />
                </div>
              </div>
            )}

            {activeTab === 'background' && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-1.5">
                  {(['transparent', 'solid', 'gradient', 'blur', 'image'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        if (m === 'image' && !st.bgImageUrl) {
                          bgFileRef.current?.click();
                        } else {
                          updateState((p) => ({ ...p, bgMode: m }));
                        }
                      }}
                      className={`rounded-lg border py-1.5 text-xs font-semibold capitalize ${
                        st.bgMode === m
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <input
                  ref={bgFileRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const url = URL.createObjectURL(f);
                    const img = new window.Image();
                    img.onload = () => {
                      bgImgCacheRef.current.set(url, img);
                      updateState((p) => ({ ...p, bgMode: 'image', bgImageUrl: url }));
                    };
                    img.src = url;
                  }}
                  className="hidden"
                />

                {st.bgMode === 'solid' && (
                  <div className="flex flex-wrap items-center gap-2">
                    {SOLID_PRESETS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => updateState((p) => ({ ...p, solidColor: c }))}
                        className={`h-7 w-7 rounded-full border-2 ${
                          st.solidColor === c ? 'border-[#2563EB] scale-110' : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    <input
                      type="color"
                      value={st.solidColor}
                      onChange={(e) => updateState((p) => ({ ...p, solidColor: e.target.value }))}
                      className="h-7 w-8 cursor-pointer"
                    />
                  </div>
                )}

                {st.bgMode === 'gradient' && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={st.gradColor1}
                        onChange={(e) => updateState((p) => ({ ...p, gradColor1: e.target.value }))}
                        className="h-8 w-full cursor-pointer rounded"
                      />
                      <input
                        type="color"
                        value={st.gradColor2}
                        onChange={(e) => updateState((p) => ({ ...p, gradColor2: e.target.value }))}
                        className="h-8 w-full cursor-pointer rounded"
                      />
                    </div>
                  </div>
                )}

                {st.bgMode === 'blur' && (
                  <div>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>Blur Intensity</span>
                      <span>{st.bgBlur}px</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={30}
                      value={st.bgBlur}
                      onChange={(e) => updateState((p) => ({ ...p, bgBlur: Number(e.target.value) }))}
                      className="w-full accent-[#2563EB]"
                    />
                  </div>
                )}
              </div>
            )}

            {activeTab === 'shadow' && (
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={st.shadowEnabled}
                    onChange={(e) =>
                      updateState((p) => ({ ...p, shadowEnabled: e.target.checked }))
                    }
                  />
                  <span>Enable Drop Shadow</span>
                </label>
                {st.shadowEnabled && (
                  <>
                    <div>
                      <div className="flex justify-between text-xs font-semibold">
                        <span>Shadow Blur</span>
                        <span>{st.shadowBlur}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={60}
                        value={st.shadowBlur}
                        onChange={(e) =>
                          updateState((p) => ({ ...p, shadowBlur: Number(e.target.value) }))
                        }
                        className="w-full accent-[#2563EB]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs font-semibold">
                        <span>Vertical Offset</span>
                        <span>{st.shadowOffsetY}px</span>
                      </div>
                      <input
                        type="range"
                        min={-40}
                        max={40}
                        value={st.shadowOffsetY}
                        onChange={(e) =>
                          updateState((p) => ({ ...p, shadowOffsetY: Number(e.target.value) }))
                        }
                        className="w-full accent-[#2563EB]"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'adjust' && (
              <div className="space-y-2.5">
                {[
                  { key: 'brightness', label: 'Brightness', min: 40, max: 180 },
                  { key: 'contrast', label: 'Contrast', min: 40, max: 180 },
                  { key: 'saturation', label: 'Saturation', min: 0, max: 200 },
                ].map((adj) => (
                  <div key={adj.key}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{adj.label}</span>
                      <span>{Number(st[adj.key as keyof BgEditState])}%</span>
                    </div>
                    <input
                      type="range"
                      min={adj.min}
                      max={adj.max}
                      value={Number(st[adj.key as keyof BgEditState])}
                      onChange={(e) =>
                        updateState((p) => ({ ...p, [adj.key]: Number(e.target.value) }))
                      }
                      className="w-full accent-[#2563EB]"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Export Format */}
          <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="grid grid-cols-3 gap-1.5">
              {(['image/png', 'image/jpeg', 'image/webp'] as ExportFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => updateState((p) => ({ ...p, format: fmt }))}
                  className={`rounded-lg border py-1.5 text-xs font-bold uppercase ${
                    st.format === fmt
                      ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {fmt.split('/')[1].replace('jpeg', 'jpg')}
                </button>
              ))}
            </div>
            {st.format === 'image/jpeg' && st.bgMode === 'transparent' && (
              <p className="text-[11px] text-amber-600">
                JPG does not support transparency; white background will be used.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Batch Filmstrip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 overflow-x-auto">
          {items.map((it) => (
            <div
              key={it.id}
              onClick={() => setActiveId(it.id)}
              className={`group relative flex h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 ${
                it.id === activeItem.id ? 'border-[#2563EB]' : 'border-slate-200'
              }`}
            >
              <img src={it.originalUrl} alt={it.name} className="h-full w-full object-cover" />
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    loadedKeysRef.current.delete(it.id);
                    origImgCacheRef.current.delete(it.id);
                    fgCanvasCacheRef.current.delete(it.id);
                    URL.revokeObjectURL(it.originalUrl);
                    setItems((prev) => prev.filter((x) => x.id !== it.id));
                  }}
                  className="absolute right-0.5 top-0.5 hidden rounded-full bg-red-600 p-0.5 text-white group-hover:block"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => addMoreRef.current?.click()}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-slate-500 hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            <Plus className="h-4 w-4" />
          </button>
          <input
            ref={addMoreRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files) loadFiles(Array.from(e.target.files));
            }}
            className="hidden"
          />
        </div>

        {items.length > 1 && (
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            <Archive className="h-3.5 w-3.5" />
            <span>Download All (ZIP)</span>
          </button>
        )}
      </div>
    </div>
  );
}
