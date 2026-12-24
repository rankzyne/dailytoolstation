'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Crop,
  Maximize2,
  Move,
  RotateCw,
  FlipHorizontal,
  SlidersHorizontal,
  Square,
  Type,
  Undo2,
  Redo2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize,
  Download,
  Archive,
  Plus,
  Trash2,
  Search,
  Lock,
  Unlock,
  SplitSquareHorizontal,
} from 'lucide-react';
import {
  createDefaultState,
  type CropRect,
  type EditState,
  type ImageItem,
  type OutputFormat,
  type ResizeMode,
  type ToolTab,
} from './types';
import { CROP_ASPECT_RATIOS, RESIZE_PRESETS } from './presets';
import {
  computeOutputDimensions,
  exportImageBlob,
  formatBytes,
  renderEditedCanvas,
} from './canvasEngine';

const TOOLBAR_ITEMS: { id: ToolTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'crop', label: 'Crop', icon: Crop },
  { id: 'resize', label: 'Resize', icon: Maximize2 },
  { id: 'move', label: 'Move', icon: Move },
  { id: 'rotate', label: 'Rotate', icon: RotateCw },
  { id: 'flip', label: 'Flip', icon: FlipHorizontal },
  { id: 'adjust', label: 'Adjust', icon: SlidersHorizontal },
  { id: 'canvas', label: 'Canvas', icon: Square },
  { id: 'watermark', label: 'Watermark', icon: Type },
];

interface Props {
  initialFiles: File[];
  onResetAll: () => void;
}

export function ImageResizerStudio({ initialFiles, onResetAll }: Props) {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<ToolTab>('resize');
  const [viewMode, setViewMode] = useState<'edit' | 'compare'>('edit');
  const [comparePos, setComparePos] = useState<number>(50);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [presetQuery, setPresetQuery] = useState<string>('');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const addMoreRef = useRef<HTMLInputElement>(null);
  const studioRef = useRef<HTMLDivElement>(null);
  const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const previewSourceCacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const loadedKeysRef = useRef<Set<string>>(new Set());
  const liveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{
    type: 'move' | 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'w' | 'e' | 'pan';
    startX: number;
    startY: number;
    startCrop: CropRect;
    startPan: { x: number; y: number };
    boxW: number;
    boxH: number;
  } | null>(null);

  const activeItem = useMemo(
    () => items.find((it) => it.id === activeId) ?? items[0] ?? null,
    [items, activeId]
  );

  // Load files idempotently (safe under React Strict Mode)
  const loadFiles = useCallback((fileList: File[]) => {
    fileList.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const id = `${file.name}-${file.size}-${file.type}-${file.lastModified}`;
      if (loadedKeysRef.current.has(id)) return;
      loadedKeysRef.current.add(id);

      const objUrl = URL.createObjectURL(file);
      const img = new window.Image();
      img.onload = () => {
        imgCacheRef.current.set(id, img);
        // Create lightweight 1200px preview buffer once per image
        const maxPrev = 1200;
        const scale = Math.min(1, maxPrev / Math.max(img.naturalWidth, img.naturalHeight));
        const pCanvas = document.createElement('canvas');
        pCanvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        pCanvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const pCtx = pCanvas.getContext('2d');
        if (pCtx) {
          pCtx.imageSmoothingEnabled = true;
          pCtx.imageSmoothingQuality = 'high';
          pCtx.drawImage(img, 0, 0, pCanvas.width, pCanvas.height);
        }
        previewSourceCacheRef.current.set(id, pCanvas);

        const def = createDefaultState(img.naturalWidth, img.naturalHeight, file.name);
        const newItem: ImageItem = {
          id,
          file,
          name: file.name,
          originalUrl: objUrl,
          origW: img.naturalWidth,
          origH: img.naturalHeight,
          size: file.size,
          state: def,
          history: [def],
          historyIndex: 0,
        };
        setItems((prev) => (prev.some((x) => x.id === id) ? prev : [...prev, newItem]));
        setActiveId((prev) => prev || id);
      };
      img.onerror = () => {
        loadedKeysRef.current.delete(id);
        URL.revokeObjectURL(objUrl);
        setErrorMsg(`Could not decode "${file.name}". It may be corrupted or unsupported.`);
      };
      img.src = objUrl;
    });
  }, []);

  useEffect(() => {
    if (initialFiles.length > 0) {
      loadFiles(initialFiles);
    }
    return () => {
      // Cleanup object URLs on unmount
      setItems((prev) => {
        prev.forEach((it) => URL.revokeObjectURL(it.originalUrl));
        return [];
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Commit state change with undo/redo history
  const updateState = useCallback(
    (updater: (prev: EditState) => EditState, recordHistory = true) => {
      if (!activeItem) return;
      setItems((prev) =>
        prev.map((it) => {
          if (it.id !== activeItem.id) return it;
          const nextState = updater(it.state);
          if (!recordHistory) {
            return { ...it, state: nextState };
          }
          const trimmed = it.history.slice(0, it.historyIndex + 1);
          const nextHistory = [...trimmed, nextState].slice(-30);
          return {
            ...it,
            state: nextState,
            history: nextHistory,
            historyIndex: nextHistory.length - 1,
          };
        })
      );
    },
    [activeItem]
  );

  const handleUndo = useCallback(() => {
    if (!activeItem || activeItem.historyIndex <= 0) return;
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== activeItem.id) return it;
        const idx = it.historyIndex - 1;
        return { ...it, state: it.history[idx], historyIndex: idx };
      })
    );
  }, [activeItem]);

  const handleRedo = useCallback(() => {
    if (!activeItem || activeItem.historyIndex >= activeItem.history.length - 1) return;
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== activeItem.id) return it;
        const idx = it.historyIndex + 1;
        return { ...it, state: it.history[idx], historyIndex: idx };
      })
    );
  }, [activeItem]);

  // Keyboard shortcuts (Ctrl+Z, Ctrl+Shift+Z)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  // Render downscaled preview directly onto persistent <canvas> via rAF (zero toDataURL, zero auto-export)
  useEffect(() => {
    if (!activeItem || !liveCanvasRef.current) return;
    const src = previewSourceCacheRef.current.get(activeItem.id) ?? imgCacheRef.current.get(activeItem.id);
    if (!src) return;

    const raf = requestAnimationFrame(() => {
      renderEditedCanvas(src, activeItem.state, 1000, liveCanvasRef.current, {
        w: activeItem.origW,
        h: activeItem.origH,
      });
    });

    return () => cancelAnimationFrame(raf);
  }, [activeItem, activeTab, viewMode]);

  // Pointer handlers for interactive crop & pan
  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const d = dragStateRef.current;
      if (!d || !activeItem) return;
      const dx = (e.clientX - d.startX) / d.boxW;
      const dy = (e.clientY - d.startY) / d.boxH;

      if (d.type === 'pan') {
        setPan({
          x: d.startPan.x + (e.clientX - d.startX),
          y: d.startPan.y + (e.clientY - d.startY),
        });
        return;
      }

      const c = { ...d.startCrop };
      const minSize = 0.05;

      if (d.type === 'move') {
        c.x = Math.max(0, Math.min(1 - c.width, c.x + dx));
        c.y = Math.max(0, Math.min(1 - c.height, c.y + dy));
      } else {
        if (d.type.includes('e')) {
          c.width = Math.max(minSize, Math.min(1 - c.x, c.width + dx));
        }
        if (d.type.includes('s')) {
          c.height = Math.max(minSize, Math.min(1 - c.y, c.height + dy));
        }
        if (d.type.includes('w')) {
          const newX = Math.max(0, Math.min(c.x + c.width - minSize, c.x + dx));
          c.width = c.width + (c.x - newX);
          c.x = newX;
        }
        if (d.type.includes('n')) {
          const newY = Math.max(0, Math.min(c.y + c.height - minSize, c.y + dy));
          c.height = c.height + (c.y - newY);
          c.y = newY;
        }
      }

      updateState((prev) => ({ ...prev, crop: c }), false);
    },
    [activeItem, updateState]
  );

  const handlePointerUp = useCallback(() => {
    if (dragStateRef.current && dragStateRef.current.type !== 'pan') {
      // Commit final crop to history
      updateState((prev) => ({ ...prev }), true);
    }
    dragStateRef.current = null;
  }, [updateState]);

  const handleDownloadSingle = async () => {
    if (!activeItem) return;
    const img = imgCacheRef.current.get(activeItem.id);
    if (!img) return;
    setIsExporting(true);
    try {
      const blob = await exportImageBlob(img, activeItem.state);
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
      a.download = `${activeItem.state.filename || 'resized'}.${ext}`;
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
        const img = imgCacheRef.current.get(item.id);
        if (!img) continue;
        const blob = await exportImageBlob(img, item.state);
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
      a.download = 'dailytoolstation-resized-images.zip';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  const applyResizeToAll = () => {
    if (!activeItem) return;
    const { width, height, resizeMode, format, quality } = activeItem.state;
    setItems((prev) =>
      prev.map((it) => ({
        ...it,
        state: { ...it.state, width, height, resizeMode, format, quality },
      }))
    );
  };

  const filteredPresets = useMemo(() => {
    const q = presetQuery.trim().toLowerCase();
    if (!q) return RESIZE_PRESETS;
    return RESIZE_PRESETS.filter(
      (p) => p.label.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    );
  }, [presetQuery]);

  if (!activeItem) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-sm text-muted">
        Loading image studio...
      </div>
    );
  }

  const st = activeItem.state;

  return (
    <div
      ref={studioRef}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="mx-auto max-w-[1440px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950"
    >
      {errorMsg && (
        <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Top Studio Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={activeItem.historyIndex <= 0}
            title="Undo (Ctrl+Z)"
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={activeItem.historyIndex >= activeItem.history.length - 1}
            title="Redo (Ctrl+Shift+Z)"
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const def = createDefaultState(activeItem.origW, activeItem.origH, activeItem.name);
              updateState(() => def, true);
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            title="Reset all changes"
            className="ml-1 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>

        {/* Center View & Zoom Controls */}
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('edit')}
              className={`rounded-md px-3 py-1 text-xs font-semibold ${
                viewMode === 'edit' ? 'bg-[#2563EB] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setViewMode('compare')}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold ${
                viewMode === 'compare' ? 'bg-[#2563EB] text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <SplitSquareHorizontal className="h-3.5 w-3.5" />
              <span>Compare</span>
            </button>
          </div>

          <div className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-1 sm:flex dark:border-slate-700 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.25, +(z - 0.15).toFixed(2)))}
              title="Zoom Out"
              className="p-1 text-slate-600 hover:text-[#2563EB]"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center text-xs font-bold text-slate-700 dark:text-slate-200">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, +(z + 0.15).toFixed(2)))}
              title="Zoom In"
              className="p-1 text-slate-600 hover:text-[#2563EB]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              title="Fit to Screen"
              className="ml-1 rounded px-1.5 py-0.5 text-[11px] font-semibold text-[#2563EB] hover:bg-blue-50"
            >
              Fit
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!document.fullscreenElement) studioRef.current?.requestFullscreen?.();
              else document.exitFullscreen?.();
            }}
            title="Fullscreen"
            className="hidden rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:text-[#2563EB] sm:block dark:border-slate-700 dark:bg-slate-800"
          >
            <Maximize className="h-4 w-4" />
          </button>
        </div>

        {/* Right Export Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetAll}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={handleDownloadSingle}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-5 py-2 text-xs font-bold text-white shadow-md transition hover:shadow-lg disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isExporting ? 'Exporting...' : 'Download Image'}</span>
          </button>
        </div>
      </div>

      {/* Main 3-Panel Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-[76px_1fr_340px]">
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
                title={tool.label}
                className={`flex shrink-0 flex-col items-center justify-center gap-1 rounded-xl px-3 py-2.5 text-[11px] font-semibold transition ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>

        {/* Central Interactive Canvas */}
        <div
          className="relative flex min-h-[380px] items-center justify-center overflow-hidden bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9),linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9)] bg-[length:20px_20px] bg-[position:0_0,10px_10px] p-4 sm:min-h-[480px] dark:bg-slate-900"
          onPointerDown={(e) => {
            if (activeTab === 'move') {
              dragStateRef.current = {
                type: 'pan',
                startX: e.clientX,
                startY: e.clientY,
                startCrop: st.crop,
                startPan: pan,
                boxW: 1,
                boxH: 1,
              };
            }
          }}
        >
          {viewMode === 'compare' ? (
            <div className="relative max-h-[440px] max-w-full overflow-hidden rounded-xl shadow-xl">
              {/* Edited */}
              <canvas
                ref={liveCanvasRef}
                className="block max-h-[440px] max-w-full select-none object-contain"
              />
              {/* Original clipped */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${comparePos}%` }}
              >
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
                aria-label="Before and after comparison slider"
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              />
              <div
                className="pointer-events-none absolute bottom-0 top-0 w-0.5 bg-white shadow"
                style={{ left: `${comparePos}%` }}
              >
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2563EB] px-2 py-1 text-[10px] font-bold text-white shadow">
                  &harr;
                </span>
              </div>
            </div>
          ) : activeTab === 'crop' ? (
            <div
              className="relative inline-block select-none shadow-xl"
              style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
            >
              <img
                src={activeItem.originalUrl}
                alt="Crop source"
                className="block max-h-[430px] max-w-full object-contain"
                draggable={false}
              />
              {/* Darkened outside mask */}
              <div
                className="absolute border-2 border-[#2563EB] bg-transparent shadow-[0_0_0_9999px_rgba(15,23,42,0.55)]"
                style={{
                  left: `${st.crop.x * 100}%`,
                  top: `${st.crop.y * 100}%`,
                  width: `${st.crop.width * 100}%`,
                  height: `${st.crop.height * 100}%`,
                  cursor: 'move',
                }}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  const parent = e.currentTarget.parentElement;
                  if (!parent) return;
                  const rect = parent.getBoundingClientRect();
                  dragStateRef.current = {
                    type: 'move',
                    startX: e.clientX,
                    startY: e.clientY,
                    startCrop: st.crop,
                    startPan: pan,
                    boxW: rect.width,
                    boxH: rect.height,
                  };
                }}
              >
                {/* Rule of thirds grid */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="border border-white/30" />
                  ))}
                </div>

                {/* 4 Corner Handles */}
                {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
                  <div
                    key={corner}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const parent = e.currentTarget.parentElement?.parentElement;
                      if (!parent) return;
                      const rect = parent.getBoundingClientRect();
                      dragStateRef.current = {
                        type: corner,
                        startX: e.clientX,
                        startY: e.clientY,
                        startCrop: st.crop,
                        startPan: pan,
                        boxW: rect.width,
                        boxH: rect.height,
                      };
                    }}
                    className={`absolute h-3.5 w-3.5 rounded-full border-2 border-white bg-[#2563EB] shadow ${
                      corner === 'nw'
                        ? '-left-2 -top-2 cursor-nwse-resize'
                        : corner === 'ne'
                          ? '-right-2 -top-2 cursor-nesw-resize'
                          : corner === 'sw'
                            ? '-bottom-2 -left-2 cursor-nesw-resize'
                            : '-bottom-2 -right-2 cursor-nwse-resize'
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div
              className="transition-transform duration-75"
              style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}
            >
              <canvas
                ref={liveCanvasRef}
                className="max-h-[430px] max-w-full rounded-lg object-contain shadow-xl"
              />
            </div>
          )}

          {/* Live Dimensions & Size Pill */}
          <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            <span>
              {activeItem.origW}&times;{activeItem.origH} ({formatBytes(activeItem.size)})
            </span>
            <span>&rarr;</span>
            <span className="text-cyan-300">
              {(() => {
                const { outW, outH } = computeOutputDimensions(activeItem.origW, activeItem.origH, st);
                return `${outW}×${outH}`;
              })()}
            </span>
          </div>
        </div>

        {/* Right Context-Sensitive Settings Panel */}
        <div className="flex flex-col justify-between border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              {activeTab} Settings
            </h3>

            {activeTab === 'crop' && (
              <div className="space-y-3">
                <p className="text-xs text-muted">
                  Drag the crop box or corners directly on the image.
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {CROP_ASPECT_RATIOS.map((ar) => (
                    <button
                      key={ar.label}
                      type="button"
                      onClick={() => {
                        updateState((prev) => {
                          if (!ar.value) return { ...prev, cropAspect: null };
                          const imgRatio = activeItem.origW / activeItem.origH;
                          const targetNormRatio = ar.value / imgRatio;
                          let w = 0.8;
                          let h = w / targetNormRatio;
                          if (h > 0.9) {
                            h = 0.9;
                            w = h * targetNormRatio;
                          }
                          return {
                            ...prev,
                            cropAspect: ar.value,
                            crop: {
                              x: (1 - w) / 2,
                              y: (1 - h) / 2,
                              width: Math.min(1, w),
                              height: Math.min(1, h),
                            },
                          };
                        });
                      }}
                      className={`rounded-lg border py-1.5 text-xs font-semibold ${
                        st.cropAspect === ar.value
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {ar.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      crop: { x: 0, y: 0, width: 1, height: 1 },
                      cropAspect: null,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Reset Crop
                </button>
              </div>
            )}

            {activeTab === 'resize' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-muted">Width (px)</label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={st.width}
                      onChange={(e) => {
                        const w = Math.max(1, Math.min(10000, Number(e.target.value) || 1));
                        updateState((prev) => ({
                          ...prev,
                          width: w,
                          height: prev.lockAspect
                            ? Math.max(1, Math.round(w / (activeItem.origW / activeItem.origH)))
                            : prev.height,
                        }));
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-muted">Height (px)</label>
                    <input
                      type="number"
                      min={1}
                      max={10000}
                      value={st.height}
                      onChange={(e) => {
                        const h = Math.max(1, Math.min(10000, Number(e.target.value) || 1));
                        updateState((prev) => ({
                          ...prev,
                          height: h,
                          width: prev.lockAspect
                            ? Math.max(1, Math.round(h * (activeItem.origW / activeItem.origH)))
                            : prev.width,
                        }));
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => updateState((p) => ({ ...p, lockAspect: !p.lockAspect }))}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]"
                  >
                    {st.lockAspect ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                    <span>{st.lockAspect ? 'Aspect Ratio Locked' : 'Aspect Ratio Unlocked'}</span>
                  </button>
                  <label className="flex items-center gap-1.5 text-xs text-slate-600">
                    <input
                      type="checkbox"
                      checked={st.preventUpscale}
                      onChange={(e) =>
                        updateState((p) => ({ ...p, preventUpscale: e.target.checked }))
                      }
                    />
                    <span>No Upscale</span>
                  </label>
                </div>

                {/* Resize Mode */}
                <div>
                  <label className="text-[11px] font-semibold text-muted">Resize Mode</label>
                  <div className="mt-1 grid grid-cols-4 gap-1">
                    {(['fit', 'fill', 'stretch', 'pad'] as ResizeMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => updateState((p) => ({ ...p, resizeMode: m }))}
                        className={`rounded-lg border py-1 text-xs font-semibold capitalize ${
                          st.resizeMode === m
                            ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Searchable Presets */}
                <div>
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={presetQuery}
                      onChange={(e) => setPresetQuery(e.target.value)}
                      placeholder="Search presets (Instagram, YouTube, A4)..."
                      className="w-full rounded-lg border border-slate-200 py-1.5 pl-8 pr-3 text-xs"
                    />
                  </div>
                  <div className="mt-2 max-h-40 space-y-1 overflow-y-auto pr-1">
                    {filteredPresets.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            width: p.w,
                            height: p.h,
                            lockAspect: false,
                          }))
                        }
                        className="flex w-full items-center justify-between rounded-lg border border-slate-100 px-2.5 py-1.5 text-left text-xs hover:bg-blue-50"
                      >
                        <span className="font-semibold text-slate-700">
                          {p.category}: {p.label}
                        </span>
                        <span className="text-[11px] font-bold text-[#2563EB]">
                          {p.w}&times;{p.h}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'move' && (
              <div className="space-y-3 text-xs text-muted">
                <p>Drag directly on the canvas to pan the preview, or use Zoom controls in the top bar.</p>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className="w-full rounded-lg border border-slate-200 py-2 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Center &amp; Reset View
                </button>
              </div>
            )}

            {(activeTab === 'rotate' || activeTab === 'flip') && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateState((p) => ({ ...p, rotation: p.rotation - 90 }))}
                    className="rounded-lg border border-slate-200 py-2 text-xs font-semibold hover:bg-slate-50"
                  >
                    Rotate -90&deg;
                  </button>
                  <button
                    type="button"
                    onClick={() => updateState((p) => ({ ...p, rotation: p.rotation + 90 }))}
                    className="rounded-lg border border-slate-200 py-2 text-xs font-semibold hover:bg-slate-50"
                  >
                    Rotate +90&deg;
                  </button>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Custom Angle</span>
                    <span>{st.rotation}&deg;</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={st.rotation}
                    onChange={(e) => updateState((p) => ({ ...p, rotation: Number(e.target.value) }))}
                    className="mt-1 w-full accent-[#2563EB]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => updateState((p) => ({ ...p, flipH: !p.flipH }))}
                    className={`rounded-lg border py-2 text-xs font-semibold ${
                      st.flipH ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                    }`}
                  >
                    Flip Horizontal
                  </button>
                  <button
                    type="button"
                    onClick={() => updateState((p) => ({ ...p, flipV: !p.flipV }))}
                    className={`rounded-lg border py-2 text-xs font-semibold ${
                      st.flipV ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                    }`}
                  >
                    Flip Vertical
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'adjust' && (
              <div className="space-y-2.5">
                {[
                  { key: 'brightness', label: 'Brightness', min: 20, max: 200, unit: '%' },
                  { key: 'contrast', label: 'Contrast', min: 20, max: 200, unit: '%' },
                  { key: 'saturation', label: 'Saturation', min: 0, max: 200, unit: '%' },
                  { key: 'blur', label: 'Blur', min: 0, max: 20, unit: 'px' },
                  { key: 'grayscale', label: 'Grayscale', min: 0, max: 100, unit: '%' },
                  { key: 'sepia', label: 'Sepia', min: 0, max: 100, unit: '%' },
                  { key: 'hue', label: 'Hue', min: -180, max: 180, unit: '°' },
                ].map((adj) => (
                  <div key={adj.key}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{adj.label}</span>
                      <span>
                        {Number(st[adj.key as keyof EditState])}
                        {adj.unit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={adj.min}
                      max={adj.max}
                      value={Number(st[adj.key as keyof EditState])}
                      onChange={(e) =>
                        updateState((p) => ({ ...p, [adj.key]: Number(e.target.value) }))
                      }
                      className="w-full accent-[#2563EB]"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'canvas' && (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Padding</span>
                    <span>{st.canvasPadding} px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={120}
                    value={st.canvasPadding}
                    onChange={(e) =>
                      updateState((p) => ({ ...p, canvasPadding: Number(e.target.value) }))
                    }
                    className="w-full accent-[#2563EB]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Corner Radius</span>
                    <span>{st.cornerRadius} px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={120}
                    value={st.cornerRadius}
                    onChange={(e) =>
                      updateState((p) => ({ ...p, cornerRadius: Number(e.target.value) }))
                    }
                    className="w-full accent-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Background</label>
                  <div className="mt-1.5 flex items-center gap-2">
                    {['transparent', '#FFFFFF', '#0F172A', '#2563EB'].map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => updateState((p) => ({ ...p, canvasBg: bg }))}
                        className={`h-7 w-7 rounded-full border-2 ${
                          st.canvasBg === bg ? 'border-[#2563EB] scale-110' : 'border-slate-300'
                        }`}
                        style={{
                          background:
                            bg === 'transparent'
                              ? 'repeating-conic-gradient(#cbd5e1 0% 25%, #fff 0% 50%) 50% / 8px 8px'
                              : bg,
                        }}
                        title={bg}
                      />
                    ))}
                    <input
                      type="color"
                      value={st.canvasBg === 'transparent' ? '#ffffff' : st.canvasBg}
                      onChange={(e) => updateState((p) => ({ ...p, canvasBg: e.target.value }))}
                      className="h-7 w-8 cursor-pointer rounded border-0 p-0"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'watermark' && (
              <div className="space-y-3">
                <input
                  type="text"
                  value={st.watermarkText}
                  onChange={(e) => updateState((p) => ({ ...p, watermarkText: e.target.value }))}
                  placeholder="Enter watermark text..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
                />
                <div className="flex items-center justify-between text-xs">
                  <span>Color</span>
                  <input
                    type="color"
                    value={st.watermarkColor}
                    onChange={(e) => updateState((p) => ({ ...p, watermarkColor: e.target.value }))}
                    className="h-6 w-8 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Size</span>
                    <span>{st.watermarkSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={96}
                    value={st.watermarkSize}
                    onChange={(e) =>
                      updateState((p) => ({ ...p, watermarkSize: Number(e.target.value) }))
                    }
                    className="w-full accent-[#2563EB]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Opacity</span>
                    <span>{Math.round(st.watermarkOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={Math.round(st.watermarkOpacity * 100)}
                    onChange={(e) =>
                      updateState((p) => ({ ...p, watermarkOpacity: Number(e.target.value) / 100 }))
                    }
                    className="w-full accent-[#2563EB]"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={st.watermarkRepeat}
                    onChange={(e) =>
                      updateState((p) => ({ ...p, watermarkRepeat: e.target.checked }))
                    }
                  />
                  <span>Tile / Repeat Watermark</span>
                </label>
              </div>
            )}
          </div>

          {/* Export Settings Footer */}
          <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="grid grid-cols-3 gap-1.5">
              {(['image/png', 'image/jpeg', 'image/webp'] as OutputFormat[]).map((fmt) => (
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
            {st.format !== 'image/png' && (
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <span>Quality</span>
                  <span>{Math.round(st.quality * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={Math.round(st.quality * 100)}
                  onChange={(e) =>
                    updateState((p) => ({ ...p, quality: Number(e.target.value) / 100 }))
                  }
                  className="w-full accent-[#2563EB]"
                />
              </div>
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
                    imgCacheRef.current.delete(it.id);
                    previewSourceCacheRef.current.delete(it.id);
                    URL.revokeObjectURL(it.originalUrl);
                    setItems((prev) => prev.filter((x) => x.id !== it.id));
                  }}
                  className="absolute right-0.5 top-0.5 hidden rounded-full bg-red-600 p-0.5 text-white group-hover:block"
                  title="Remove"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => addMoreRef.current?.click()}
            className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-xs font-semibold text-slate-500 hover:border-[#2563EB] hover:text-[#2563EB]"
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={applyResizeToAll}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Apply to All
            </button>
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>Download All (ZIP)</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
