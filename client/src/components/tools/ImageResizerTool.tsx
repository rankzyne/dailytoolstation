'use client';

import React, { useState, useRef } from 'react';
import JSZip from 'jszip';
import { Upload, Download, Lock, Unlock, RotateCcw, RotateCw, FlipHorizontal, Archive } from 'lucide-react';

const PRESETS = [
  { label: 'Instagram Post', w: 1080, h: 1080 },
  { label: 'Instagram Story', w: 1080, h: 1920 },
  { label: 'YouTube Thumbnail', w: 1280, h: 720 },
  { label: 'LinkedIn Post', w: 1200, h: 627 },
  { label: 'X / Twitter Post', w: 1200, h: 675 },
  { label: 'Passport (2×2 in)', w: 600, h: 600 },
];

export function ImageResizerTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [width, setWidth] = useState<number>(1080);
  const [height, setHeight] = useState<number>(1080);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [resizedUrl, setResizedUrl] = useState<string>('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const renderToBlob = (
    image: HTMLImageElement,
    w: number,
    h: number,
    rot: number,
    flip: boolean,
    fmt: 'image/png' | 'image/jpeg' | 'image/webp'
  ): Promise<Blob | null> => {
    return new Promise((resolve) => {
      if (w <= 0 || h <= 0) return resolve(null);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(null);

      if (fmt === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.scale(flip ? -1 : 1, 1);
      ctx.drawImage(image, -w / 2, -h / 2, w, h);
      ctx.restore();

      canvas.toBlob(resolve, fmt, 0.92);
    });
  };

  const updatePreview = (
    image: HTMLImageElement,
    w: number,
    h: number,
    rot: number,
    flip: boolean,
    fmt: 'image/png' | 'image/jpeg' | 'image/webp'
  ) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const blob = await renderToBlob(image, w, h, rot, flip, fmt);
      if (blob) {
        setResizedUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      }
    }, 120);
  };

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const valid = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) return;
    setFiles(valid);

    const objUrl = URL.createObjectURL(valid[0]);
    const img = new window.Image();
    img.onload = () => {
      setImgEl(img);
      setWidth(img.width);
      setHeight(img.height);
      setAspectRatio(img.width / img.height);
      updatePreview(img, img.width, img.height, rotation, flipH, format);
      URL.revokeObjectURL(objUrl);
    };
    img.src = objUrl;
  };

  const handleBatchZip = async () => {
    const zip = new JSZip();
    const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
    for (const f of files) {
      const objUrl = URL.createObjectURL(f);
      const img = await new Promise<HTMLImageElement>((res) => {
        const i = new window.Image();
        i.onload = () => res(i);
        i.src = objUrl;
      });
      URL.revokeObjectURL(objUrl);
      const blob = await renderToBlob(img, width, height, rotation, flipH, format);
      if (blob) {
        zip.file(`resized-${width}x${height}-${f.name.replace(/\.[^.]+$/, '')}.${ext}`, blob);
      }
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dailytoolstation-resized-${width}x${height}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';

  return (
    <div className="space-y-6">
      {files.length === 0 ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
            <Upload className="h-7 w-7" />
          </div>
          <p className="font-heading text-lg font-bold text-[#0F172A] dark:text-white">
            Drag &amp; drop single or multiple images to resize
          </p>
          <p className="mt-1 text-sm text-muted">
            Social media presets, rotation, flip, and batch ZIP export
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
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-[#0F172A] dark:text-white">
                Resize Settings ({files.length} {files.length === 1 ? 'file' : 'files'})
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFiles([]);
                  setResizedUrl('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-heading"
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
                  onChange={(e) => {
                    const w = Number(e.target.value);
                    setWidth(w);
                    const h = lockAspect ? Math.round(w / aspectRatio) : height;
                    if (lockAspect) setHeight(h);
                    if (imgEl) updatePreview(imgEl, w, h, rotation, flipH, format);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Height (px)</label>
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={height}
                  onChange={(e) => {
                    const h = Number(e.target.value);
                    setHeight(h);
                    const w = lockAspect ? Math.round(h * aspectRatio) : width;
                    if (lockAspect) setWidth(w);
                    if (imgEl) updatePreview(imgEl, w, h, rotation, flipH, format);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setLockAspect((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold"
              >
                {lockAspect ? <Lock className="h-3.5 w-3.5 text-primary" /> : <Unlock className="h-3.5 w-3.5" />}
                <span>{lockAspect ? 'Locked' : 'Unlocked'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const rot = (rotation + 90) % 360;
                  setRotation(rot);
                  if (imgEl) updatePreview(imgEl, width, height, rot, flipH, format);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Rotate 90°</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const f = !flipH;
                  setFlipH(f);
                  if (imgEl) updatePreview(imgEl, width, height, rotation, f, format);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold"
              >
                <FlipHorizontal className="h-3.5 w-3.5" />
                <span>Flip</span>
              </button>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
                Social &amp; Document Presets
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
                      if (imgEl) updatePreview(imgEl, preset.w, preset.h, rotation, flipH, format);
                    }}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-left text-xs hover:border-primary/40 hover:bg-surface-blue/50"
                  >
                    <p className="font-semibold text-[#0F172A] dark:text-white">{preset.label}</p>
                    <p className="text-[11px] text-muted">
                      {preset.w} &times; {preset.h}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(['image/png', 'image/jpeg', 'image/webp'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => {
                    setFormat(fmt);
                    if (imgEl) updatePreview(imgEl, width, height, rotation, flipH, fmt);
                  }}
                  className={`rounded-xl border py-1.5 text-xs font-semibold ${
                    format === fmt ? 'border-primary bg-surface-blue text-primary' : 'border-slate-200'
                  }`}
                >
                  {fmt === 'image/png' ? 'PNG' : fmt === 'image/jpeg' ? 'JPG' : 'WebP'}
                </button>
              ))}
            </div>

            {files.length > 1 ? (
              <button
                type="button"
                onClick={handleBatchZip}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary-hover"
              >
                <Archive className="h-4 w-4" />
                <span>Download All ({files.length}) as ZIP</span>
              </button>
            ) : (
              resizedUrl && (
                <a
                  href={resizedUrl}
                  download={`resized-${width}x${height}-${files[0].name.replace(/\.[^.]+$/, '')}.${ext}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white hover:bg-primary-hover"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Resized Image</span>
                </a>
              )
            )}
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/60">
            {resizedUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={resizedUrl}
                alt="Resized preview"
                className="max-h-[380px] rounded-xl object-contain shadow-sm"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
