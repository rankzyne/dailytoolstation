'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, RotateCcw } from 'lucide-react';

export function SignatureResizerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [width, setWidth] = useState(200);
  const [height, setHeight] = useState(80);
  const [cleanBg, setCleanBg] = useState(true);
  const [resultUrl, setResultUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const renderSignature = (image: HTMLImageElement, w: number, h: number, clean: boolean) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(image, 0, 0, w, h);

    if (clean) {
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const brightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
        if (brightness > 190) {
          data[i + 3] = 0;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    canvas.toBlob((blob) => {
      if (blob) {
        setResultUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      }
    }, 'image/png');
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new window.Image();
      img.onload = () => {
        setImgEl(img);
        renderSignature(img, width, height, cleanBg);
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(selected);
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
            <Upload className="h-7 w-7" />
          </div>
          <p className="font-heading text-lg font-bold text-heading dark:text-white">
            Upload your signature image
          </p>
          <p className="mt-1 text-sm text-muted">
            Resize &amp; clean paper background for online exam and application forms
          </p>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-heading dark:text-white">
                Signature Settings
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setResultUrl('');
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
                  value={width}
                  onChange={(e) => {
                    const w = Number(e.target.value);
                    setWidth(w);
                    if (imgEl && w > 0) renderSignature(imgEl, w, height, cleanBg);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-heading dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Height (px)</label>
                <input
                  type="number"
                  value={height}
                  onChange={(e) => {
                    const h = Number(e.target.value);
                    setHeight(h);
                    if (imgEl && h > 0) renderSignature(imgEl, width, h, cleanBg);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-heading dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium text-body dark:text-slate-300">
              <input
                type="checkbox"
                checked={cleanBg}
                onChange={(e) => {
                  setCleanBg(e.target.checked);
                  if (imgEl) renderSignature(imgEl, width, height, e.target.checked);
                }}
                className="h-4 w-4 accent-primary"
              />
              <span>Remove white paper background (Transparent PNG)</span>
            </label>

            {resultUrl && (
              <a
                href={resultUrl}
                download={`signature-${width}x${height}.png`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                <Download className="h-4 w-4" />
                <span>Download Signature (PNG)</span>
              </a>
            )}
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/60">
            {resultUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={resultUrl} alt="Resized signature preview" className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
