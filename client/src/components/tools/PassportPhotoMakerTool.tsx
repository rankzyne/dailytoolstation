'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, RotateCcw } from 'lucide-react';

const PASSPORT_SIZES = [
  { id: 'us', label: 'US Passport (2×2 in)', w: 600, h: 600 },
  { id: 'india', label: 'India / UK / EU (35×45 mm)', w: 413, h: 531 },
  { id: 'visa', label: 'Visa Square (51×51 mm)', w: 600, h: 600 },
];

export function PassportPhotoMakerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [preset, setPreset] = useState(PASSPORT_SIZES[0]);
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [photoUrl, setPhotoUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const renderPassport = (image: HTMLImageElement, target: typeof PASSPORT_SIZES[0], bg: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = target.w;
    canvas.height = target.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, target.w, target.h);

    // Center-crop cover fit
    const scale = Math.max(target.w / image.width, target.h / image.height);
    const drawW = image.width * scale;
    const drawH = image.height * scale;
    const dx = (target.w - drawW) / 2;
    const dy = (target.h - drawH) / 2;
    ctx.drawImage(image, dx, dy, drawW, drawH);

    canvas.toBlob((blob) => {
      if (blob) {
        setPhotoUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      }
    }, 'image/jpeg', 0.95);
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
        renderPassport(img, preset, bgColor);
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
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Upload className="h-7 w-7" />
          </div>
          <p className="font-heading text-lg font-bold text-heading dark:text-white">
            Upload your photo for Passport Size
          </p>
          <p className="mt-1 text-sm text-muted">
            Supports US 2&times;2 in, India/UK/EU 35&times;45 mm &middot; Instant JPG download
          </p>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="font-heading text-base font-bold text-heading dark:text-white">
                Passport Format
              </h3>
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  setPhotoUrl('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-heading"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div className="space-y-2">
              {PASSPORT_SIZES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPreset(item);
                    if (imgEl) renderPassport(imgEl, item, bgColor);
                  }}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                    preset.id === item.id
                      ? 'border-primary bg-surface-blue text-primary dark:bg-blue-950/50'
                      : 'border-slate-200 text-body hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {item.label} ({item.w}&times;{item.h}px)
                </button>
              ))}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-muted">Background Color</label>
              <div className="flex gap-2">
                {['#FFFFFF', '#EFF6FF', '#F1F5F9'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setBgColor(c);
                      if (imgEl) renderPassport(imgEl, preset, c);
                    }}
                    className={`h-8 w-8 rounded-full border-2 ${
                      bgColor === c ? 'border-primary' : 'border-slate-200'
                    }`}
                    style={{ backgroundColor: c }}
                    aria-label={`Set background ${c}`}
                  />
                ))}
              </div>
            </div>

            {photoUrl && (
              <a
                href={photoUrl}
                download={`passport-${preset.id}.jpg`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                <Download className="h-4 w-4" />
                <span>Download Passport Photo</span>
              </a>
            )}
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/60">
            {photoUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={photoUrl} alt="Passport preview" className="max-h-[340px] rounded-lg border border-slate-200 shadow-md" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
