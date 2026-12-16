'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, RotateCcw } from 'lucide-react';

export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [tolerance, setTolerance] = useState<number>(35);
  const [bgMode, setBgMode] = useState<'transparent' | 'white' | 'blue'>('transparent');
  const [resultUrl, setResultUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processBg = (image: HTMLImageElement, tol: number, mode: 'transparent' | 'white' | 'blue') => {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(image, 0, 0);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;

    // Sample top-left corner pixel as background reference
    const bgR = data[0];
    const bgG = data[1];
    const bgB = data[2];

    for (let i = 0; i < data.length; i += 4) {
      const dr = data[i] - bgR;
      const dg = data[i + 1] - bgG;
      const db = data[i + 2] - bgB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      if (dist < tol * 2.5) {
        if (mode === 'transparent') {
          data[i + 3] = 0;
        } else if (mode === 'white') {
          data[i] = 255;
          data[i + 1] = 255;
          data[i + 2] = 255;
        } else {
          data[i] = 239;
          data[i + 1] = 246;
          data[i + 2] = 255;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);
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
        processBg(img, tolerance, bgMode);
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
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
            <Upload className="h-7 w-7" />
          </div>
          <p className="font-heading text-lg font-bold text-heading dark:text-white">
            Select an image to remove background
          </p>
          <p className="mt-1 text-sm text-muted">
            Works best on solid or clean backgrounds &middot; Instant PNG download
          </p>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-heading dark:text-white">
                Background Settings
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setResultUrl('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-heading dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="font-medium text-body dark:text-slate-300">Edge Tolerance</span>
                <span className="font-bold text-primary">{tolerance}</span>
              </div>
              <input
                type="range"
                min={5}
                max={90}
                value={tolerance}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTolerance(val);
                  if (imgEl) processBg(imgEl, val, bgMode);
                }}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-body dark:text-slate-300">
                Replacement Background
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['transparent', 'white', 'blue'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setBgMode(m);
                      if (imgEl) processBg(imgEl, tolerance, m);
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold capitalize transition-colors ${
                      bgMode === m
                        ? 'border-primary bg-surface-blue text-primary dark:bg-blue-950/50'
                        : 'border-slate-200 text-body hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {resultUrl && (
              <a
                href={resultUrl}
                download={`nobg-${file.name.replace(/\.[^.]+$/, '')}.png`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                <Download className="h-4 w-4" />
                <span>Download PNG</span>
              </a>
            )}
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%),linear-gradient(-45deg,#f1f5f9_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#f1f5f9_75%),linear-gradient(-45deg,transparent_75%,#f1f5f9_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0] p-4 lg:col-span-7 dark:border-slate-800">
            {resultUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={resultUrl} alt="Background removed preview" className="max-h-[360px] rounded-xl object-contain" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
