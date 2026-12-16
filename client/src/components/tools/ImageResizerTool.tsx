'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, Lock, Unlock, RotateCcw } from 'lucide-react';

const PRESETS = [
  { label: 'Instagram Square', w: 1080, h: 1080 },
  { label: 'YouTube Thumbnail', w: 1280, h: 720 },
  { label: 'Full HD', w: 1920, h: 1080 },
  { label: 'Passport (2x2 in)', w: 600, h: 600 },
];

export function ImageResizerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(1);
  const [resizedUrl, setResizedUrl] = useState<string>('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const renderResized = (image: HTMLImageElement, w: number, h: number) => {
    if (w <= 0 || h <= 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, w, h);
    canvas.toBlob((blob) => {
      if (blob) {
        setResizedUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      }
    }, 'image/png');
  };

  const scheduleResize = (image: HTMLImageElement, w: number, h: number) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      renderResized(image, w, h);
    }, 150);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    const objectUrl = URL.createObjectURL(selected);
    const img = new window.Image();
    img.onload = () => {
      setImgEl(img);
      setWidth(img.width);
      setHeight(img.height);
      setAspectRatio(img.width / img.height);
      renderResized(img, img.width, img.height);
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  };

  const handleWidthChange = (newW: number) => {
    setWidth(newW);
    const newH = lockAspect ? Math.round(newW / aspectRatio) : height;
    if (lockAspect) setHeight(newH);
    if (imgEl) scheduleResize(imgEl, newW, newH);
  };

  const handleHeightChange = (newH: number) => {
    setHeight(newH);
    const newW = lockAspect ? Math.round(newH * aspectRatio) : width;
    if (lockAspect) setWidth(newW);
    if (imgEl) scheduleResize(imgEl, newW, newH);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <Upload className="h-7 w-7" />
          </div>
          <p className="font-heading text-lg font-bold text-heading dark:text-white">
            Select an image to resize
          </p>
          <p className="mt-1 text-sm text-muted">
            Supports JPG, PNG, WebP &middot; Exact pixel dimensions
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-heading dark:text-white">
                Dimensions (px)
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setResizedUrl('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-heading dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Width (px)</label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={width}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Height (px)</label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={height}
                  onChange={(e) => handleHeightChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLockAspect((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-body hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {lockAspect ? <Lock className="h-3.5 w-3.5 text-primary" /> : <Unlock className="h-3.5 w-3.5" />}
              <span>{lockAspect ? 'Aspect Ratio Locked' : 'Aspect Ratio Unlocked'}</span>
            </button>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
                Quick Presets
              </p>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setLockAspect(false);
                      setWidth(preset.w);
                      setHeight(preset.h);
                      if (imgEl) renderResized(imgEl, preset.w, preset.h);
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-left text-xs transition-colors hover:border-primary/40 hover:bg-surface-blue/50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <p className="font-semibold text-heading dark:text-white">{preset.label}</p>
                    <p className="text-[11px] text-muted">
                      {preset.w} &times; {preset.h}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {resizedUrl && (
              <a
                href={resizedUrl}
                download={`resized-${width}x${height}-${file.name.replace(/\.[^.]+$/, '')}.png`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                <Download className="h-4 w-4" />
                <span>Download Resized Image</span>
              </a>
            )}
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/60">
            {resizedUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={resizedUrl}
                alt="Resized preview"
                className="max-h-[360px] rounded-xl object-contain shadow-sm"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
