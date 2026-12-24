'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Loader2,
  CheckSquare,
  Square,
  Archive,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

type TargetFormat = 'image/webp' | 'image/jpeg' | 'image/png';

interface ConvertItem {
  id: string;
  file: File;
  name: string;
  origUrl: string;
  origW: number;
  origH: number;
  origSize: number;
  selected: boolean;
  status: 'idle' | 'converting' | 'done' | 'error';
  convertedUrl?: string;
  convertedSize?: number;
  convertedExt?: string;
  outW?: number;
  outH?: number;
  errorMsg?: string;
}

interface Props {
  initialFiles: File[];
  onResetAll: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageConverterStudio({ initialFiles, onResetAll }: Props) {
  const [items, setItems] = useState<ConvertItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [format, setFormat] = useState<TargetFormat>('image/webp');
  const [quality, setQuality] = useState<number>(88);
  const [maxWidth, setMaxWidth] = useState<number>(0); // 0 = original
  const [bgFill, setBgFill] = useState<string>('#FFFFFF');
  const [isBatchRunning, setIsBatchRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const addMoreRef = useRef<HTMLInputElement>(null);
  const loadedKeysRef = useRef<Set<string>>(new Set());
  const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const loadFiles = useCallback((fileList: File[]) => {
    setErrorMsg('');
    fileList.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const id = `${file.name}-${file.size}-${file.lastModified}`;
      if (loadedKeysRef.current.has(id)) return;
      loadedKeysRef.current.add(id);

      const url = URL.createObjectURL(file);
      const img = new window.Image();
      img.onload = () => {
        imgCacheRef.current.set(id, img);
        const rec: ConvertItem = {
          id,
          file,
          name: file.name,
          origUrl: url,
          origW: img.naturalWidth,
          origH: img.naturalHeight,
          origSize: file.size,
          selected: true,
          status: 'idle',
        };
        setItems((prev) => (prev.some((x) => x.id === id) ? prev : [...prev, rec]));
        setActiveId((prev) => prev || id);
      };
      img.onerror = () => {
        loadedKeysRef.current.delete(id);
        URL.revokeObjectURL(url);
        setErrorMsg(`Could not decode "${file.name}".`);
      };
      img.src = url;
    });
  }, []);

  useEffect(() => {
    if (initialFiles.length > 0) loadFiles(initialFiles);
    return () => {
      setItems((prev) => {
        prev.forEach((it) => {
          URL.revokeObjectURL(it.origUrl);
          if (it.convertedUrl) URL.revokeObjectURL(it.convertedUrl);
        });
        return [];
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeItem = useMemo(
    () => items.find((i) => i.id === activeId) ?? items[0] ?? null,
    [items, activeId]
  );

  const convertItem = async (item: ConvertItem) => {
    const img = imgCacheRef.current.get(item.id);
    if (!img) return;
    setItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, status: 'converting', errorMsg: '' } : x))
    );

    try {
      let outW = item.origW;
      let outH = item.origH;
      if (maxWidth > 0 && item.origW > maxWidth) {
        const ratio = maxWidth / item.origW;
        outW = maxWidth;
        outH = Math.max(1, Math.round(item.origH * ratio));
      }

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      if (format === 'image/jpeg') {
        ctx.fillStyle = bgFill;
        ctx.fillRect(0, 0, outW, outH);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, outW, outH);

      const blob = await new Promise<Blob | null>((r) =>
        canvas.toBlob(r, format, format === 'image/png' ? undefined : quality / 100)
      );
      if (!blob) throw new Error('Encoding failed');

      const outExt = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
      const url = URL.createObjectURL(blob);

      setItems((prev) =>
        prev.map((x) => {
          if (x.id !== item.id) return x;
          if (x.convertedUrl) URL.revokeObjectURL(x.convertedUrl);
          return {
            ...x,
            status: 'done',
            convertedUrl: url,
            convertedSize: blob.size,
            convertedExt: outExt,
            outW,
            outH,
          };
        })
      );
    } catch {
      setItems((prev) =>
        prev.map((x) =>
          x.id === item.id ? { ...x, status: 'error', errorMsg: 'Conversion failed.' } : x
        )
      );
    }
  };

  const handleConvertSelected = async () => {
    const targets = items.filter((i) => i.selected);
    if (targets.length === 0) return;
    setIsBatchRunning(true);
    try {
      for (const item of targets) {
        await convertItem(item);
      }
    } finally {
      setIsBatchRunning(false);
    }
  };

  const handleDownloadZip = async () => {
    const ready = items.filter((i) => i.convertedUrl);
    if (ready.length === 0) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const item of ready) {
      if (!item.convertedUrl) continue;
      const res = await fetch(item.convertedUrl);
      const blob = await res.blob();
      const base = item.name.replace(/\.[^.]+$/, '');
      zip.file(`${base}.${item.convertedExt || 'webp'}`, blob);
    }
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dailytoolstation-converted-images.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1440px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950">
      {errorMsg && (
        <div className="flex items-center gap-2 border-b border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => addMoreRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Images</span>
          </button>
          <input
            ref={addMoreRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files) loadFiles(Array.from(e.target.files));
              e.target.value = '';
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => setItems((p) => p.map((x) => ({ ...x, selected: true })))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <CheckSquare className="h-3.5 w-3.5" /> All
          </button>
          <button
            type="button"
            onClick={() => setItems((p) => p.map((x) => ({ ...x, selected: false })))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Square className="h-3.5 w-3.5" /> None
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

      {/* 3-Panel Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr_320px]">
        {/* Left File Manager */}
        <div className="max-h-[460px] space-y-2 overflow-y-auto border-b border-slate-200 bg-slate-50/50 p-3 lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-slate-900/50">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveId(item.id)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-2 transition ${
                item.id === activeItem?.id
                  ? 'border-[#2563EB] bg-blue-50/70'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <input
                type="checkbox"
                checked={item.selected}
                onClick={(e) => e.stopPropagation()}
                onChange={() =>
                  setItems((prev) =>
                    prev.map((x) => (x.id === item.id ? { ...x, selected: !x.selected } : x))
                  )
                }
              />
              <img
                src={item.origUrl}
                alt={item.name}
                className="h-10 w-10 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#0F172A]">{item.name}</p>
                <p className="text-[10px] text-muted">
                  {formatBytes(item.origSize)}
                  {item.convertedSize ? ` → ${formatBytes(item.convertedSize)}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  loadedKeysRef.current.delete(item.id);
                  URL.revokeObjectURL(item.origUrl);
                  if (item.convertedUrl) URL.revokeObjectURL(item.convertedUrl);
                  setItems((prev) => prev.filter((x) => x.id !== item.id));
                }}
                className="rounded p-1 text-red-500 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Center Preview */}
        <div className="flex min-h-[380px] flex-col items-center justify-center bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9),linear-gradient(45deg,#f1f5f9_25%,transparent_25%,transparent_75%,#f1f5f9_75%,#f1f5f9)] bg-[length:20px_20px] bg-[position:0_0,10px_10px] p-6 dark:bg-slate-900">
          {activeItem && (
            <>
              <img
                src={activeItem.convertedUrl || activeItem.origUrl}
                alt={activeItem.name}
                className="max-h-[340px] max-w-full rounded-xl object-contain shadow-xl"
              />
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold">
                <span className="rounded-full bg-slate-900/80 px-3 py-1 text-white">
                  {activeItem.origW}&times;{activeItem.origH} ({formatBytes(activeItem.origSize)})
                </span>
                {activeItem.status === 'done' && activeItem.convertedSize && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1 text-white">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {activeItem.convertedExt?.toUpperCase()} ({formatBytes(activeItem.convertedSize)})
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Export Settings */}
        <div className="flex flex-col justify-between border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Conversion Settings
            </h3>

            <div>
              <label className="text-[11px] font-semibold text-muted">Output Format</label>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {(['image/webp', 'image/jpeg', 'image/png'] as TargetFormat[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={`rounded-lg border py-2 text-xs font-bold uppercase ${
                      format === f ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {f.split('/')[1].replace('jpeg', 'jpg')}
                  </button>
                ))}
              </div>
            </div>

            {format !== 'image/png' && (
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <span>Quality</span>
                  <span>{quality}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>
            )}

            {format === 'image/jpeg' && (
              <div>
                <label className="text-[11px] font-semibold text-muted">
                  Transparent Background Fill
                </label>
                <div className="mt-1 flex items-center gap-2">
                  {['#FFFFFF', '#0F172A'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setBgFill(c)}
                      className={`h-7 w-7 rounded-full border-2 ${
                        bgFill === c ? 'border-[#2563EB] scale-110' : 'border-slate-300'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <input
                    type="color"
                    value={bgFill}
                    onChange={(e) => setBgFill(e.target.value)}
                    className="h-7 w-8 cursor-pointer"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold text-muted">Max Width (Optional)</label>
              <select
                value={maxWidth}
                onChange={(e) => setMaxWidth(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
              >
                <option value={0}>Original Dimensions</option>
                <option value={1920}>1920 px</option>
                <option value={1280}>1280 px</option>
                <option value={800}>800 px</option>
                <option value={512}>512 px</option>
              </select>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={handleConvertSelected}
              disabled={isBatchRunning || items.filter((i) => i.selected).length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] py-3 text-xs font-bold text-white shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {isBatchRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>{isBatchRunning ? 'Converting...' : 'Convert Selected'}</span>
            </button>

            {activeItem?.convertedUrl && (
              <a
                href={activeItem.convertedUrl}
                download={`${activeItem.name.replace(/\.[^.]+$/, '')}.${activeItem.convertedExt || 'webp'}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                <span>Download Current</span>
              </a>
            )}

            {items.filter((i) => i.convertedUrl).length > 1 && (
              <button
                type="button"
                onClick={handleDownloadZip}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Archive className="h-4 w-4" />
                <span>Download All (ZIP)</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
