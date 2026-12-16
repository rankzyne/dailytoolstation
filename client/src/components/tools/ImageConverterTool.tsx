'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, RotateCcw } from 'lucide-react';

type TargetFormat = 'image/png' | 'image/jpeg' | 'image/webp';

export function ImageConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('image/webp');
  const [convertedUrl, setConvertedUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertFile = (selected: File, fmt: TargetFormat) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        if (fmt === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              setConvertedUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return URL.createObjectURL(blob);
              });
            }
          },
          fmt,
          0.92
        );
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(selected);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    convertFile(selected, targetFormat);
  };

  const ext = targetFormat === 'image/png' ? 'png' : targetFormat === 'image/jpeg' ? 'jpg' : 'webp';

  return (
    <div className="space-y-6">
      {!file ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-100 text-cyan-600 dark:bg-cyan-950/60 dark:text-cyan-400">
            <Upload className="h-7 w-7" />
          </div>
          <p className="font-heading text-lg font-bold text-heading dark:text-white">
            Select an image to convert
          </p>
          <p className="mt-1 text-sm text-muted">
            Convert between PNG, JPG, and WebP instantly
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
        <div className="mx-auto max-w-xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="truncate text-sm font-semibold text-heading dark:text-white">
              {file.name}
            </p>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setConvertedUrl('');
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-heading dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-body dark:text-slate-300">
              Convert To:
            </label>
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
                    convertFile(file, item.id);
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
          </div>

          {convertedUrl && (
            <a
              href={convertedUrl}
              download={`${file.name.replace(/\.[^.]+$/, '')}.${ext}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
            >
              <Download className="h-4 w-4" />
              <span>Download {ext.toUpperCase()}</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
