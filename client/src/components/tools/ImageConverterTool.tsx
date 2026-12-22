'use client';

import React, { useState, useRef } from 'react';
import JSZip from 'jszip';
import { Upload, Download, RotateCcw, Archive } from 'lucide-react';

type TargetFormat = 'image/png' | 'image/jpeg' | 'image/webp';

interface ConvertedItem {
  id: string;
  file: File;
  blob: Blob | null;
  url: string;
}

export function ImageConverterTool() {
  const [items, setItems] = useState<ConvertedItem[]>([]);
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('image/webp');
  const [quality, setQuality] = useState<number>(92);
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertSingle = async (
    file: File,
    fmt: TargetFormat,
    q: number,
    bg: string
  ): Promise<ConvertedItem> => {
    const objUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new window.Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = objUrl;
    });
    URL.revokeObjectURL(objUrl);

    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { id: `${file.name}-${Date.now()}`, file, blob: null, url: '' };
    }
    if (fmt === 'image/jpeg') {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise<Blob | null>((res) =>
      canvas.toBlob(res, fmt, q / 100)
    );
    return {
      id: `${file.name}-${Date.now()}-${Math.random()}`,
      file,
      blob,
      url: blob ? URL.createObjectURL(blob) : '',
    };
  };

  const processBatch = async (
    files: File[],
    fmt = targetFormat,
    q = quality,
    bg = bgColor
  ) => {
    if (files.length === 0) return;
    setIsProcessing(true);
    const results: ConvertedItem[] = [];
    for (const f of files) {
      results.push(await convertSingle(f, fmt, q, bg));
    }
    setItems(results);
    setIsProcessing(false);
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const valid = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (valid.length > 0) processBatch(valid);
  };

  const ext = targetFormat === 'image/png' ? 'png' : targetFormat === 'image/jpeg' ? 'jpg' : 'webp';

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    items.forEach((item) => {
      if (item.blob) {
        zip.file(`${item.file.name.replace(/\.[^.]+$/, '')}.${ext}`, item.blob);
      }
    });
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dailytoolstation-converted-${ext}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400">
          <Upload className="h-6 w-6" />
        </div>
        <p className="font-heading text-base font-bold text-[#0F172A] dark:text-white">
          Drag &amp; drop single or multiple images to convert
        </p>
        <p className="mt-1 text-xs text-muted">
          Batch convert between PNG, JPG, and WebP with quality control &amp; ZIP export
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
        <div className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-[#0F172A] dark:text-white">
              {items.length} {items.length === 1 ? 'Image' : 'Images'} Ready
            </p>
            <button
              type="button"
              onClick={() => setItems([])}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-heading"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: 'image/png', label: 'PNG' },
                { id: 'image/jpeg', label: 'JPG' },
                { id: 'image/webp', label: 'WebP' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTargetFormat(item.id);
                  processBatch(items.map((i) => i.file), item.id, quality, bgColor);
                }}
                className={`rounded-xl border py-2.5 text-sm font-bold transition-colors ${
                  targetFormat === item.id
                    ? 'border-primary bg-surface-blue text-primary dark:bg-blue-950/50'
                    : 'border-slate-200 text-body hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {targetFormat !== 'image/png' && (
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
                  processBatch(items.map((i) => i.file), targetFormat, q, bgColor);
                }}
                className="w-full accent-primary"
              />
            </div>
          )}

          {targetFormat === 'image/jpeg' && (
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-muted">
                Background for Transparent PNGs:
              </label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => {
                  const c = e.target.value;
                  setBgColor(c);
                  processBatch(items.map((i) => i.file), targetFormat, quality, c);
                }}
                className="h-8 w-14 cursor-pointer rounded-lg border border-slate-200 p-0.5"
              />
            </div>
          )}

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2.5 text-sm">
                <span className="max-w-[260px] truncate font-medium text-body dark:text-slate-300">
                  {item.file.name}
                </span>
                {item.url && (
                  <a
                    href={item.url}
                    download={`${item.file.name.replace(/\.[^.]+$/, '')}.${ext}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-surface-blue px-3 py-1.5 text-xs font-bold text-primary hover:bg-blue-100"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {ext.toUpperCase()}
                  </a>
                )}
              </div>
            ))}
          </div>

          {items.length > 1 && (
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isProcessing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              <Archive className="h-4 w-4" />
              <span>Download All ({items.length}) as ZIP</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
