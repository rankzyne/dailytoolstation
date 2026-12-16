'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, ImageDown, RotateCcw } from 'lucide-react';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export function ImageCompressorTool() {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [compressedUrl, setCompressedUrl] = useState<string>('');
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [quality, setQuality] = useState<number>(75);
  const [format, setFormat] = useState<'image/jpeg' | 'image/webp'>('image/jpeg');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImage = (file: File, q: number, fmt: 'image/jpeg' | 'image/webp') => {
    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setIsProcessing(false);
          return;
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              setCompressedSize(blob.size);
              setCompressedUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return URL.createObjectURL(blob);
              });
            }
            setIsProcessing(false);
          },
          fmt,
          q / 100
        );
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOriginalFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    processImage(file, quality, format);
  };

  const handleQualityChange = (newQuality: number) => {
    setQuality(newQuality);
    if (originalFile) processImage(originalFile, newQuality, format);
  };

  const handleFormatChange = (newFmt: 'image/jpeg' | 'image/webp') => {
    setFormat(newFmt);
    if (originalFile) processImage(originalFile, quality, newFmt);
  };

  const savings =
    originalFile && compressedSize > 0
      ? Math.max(0, Math.round(((originalFile.size - compressedSize) / originalFile.size) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {!originalFile ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
        >
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
            <Upload className="h-7 w-7" />
          </div>
          <p className="font-heading text-lg font-bold text-heading dark:text-white">
            Select an image to compress
          </p>
          <p className="mt-1 text-sm text-muted">
            Supports JPG, PNG, WebP &middot; 100% private in-browser processing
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
                Compression Settings
              </h3>
              <button
                type="button"
                onClick={() => {
                  setOriginalFile(null);
                  setCompressedUrl('');
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-heading dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="font-medium text-body dark:text-slate-300">Quality</span>
                <span className="font-bold text-primary">{quality}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={quality}
                onChange={(e) => handleQualityChange(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-body dark:text-slate-300">
                Output Format
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['image/jpeg', 'image/webp'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => handleFormatChange(fmt)}
                    className={`rounded-xl border px-3 py-2 text-sm font-semibold transition-colors ${
                      format === fmt
                        ? 'border-primary bg-surface-blue text-primary dark:bg-blue-950/50'
                        : 'border-slate-200 text-body hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {fmt === 'image/jpeg' ? 'JPG' : 'WebP'}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Original Size:</span>
                <span className="font-semibold text-heading dark:text-white">
                  {formatBytes(originalFile.size)}
                </span>
              </div>
              <div className="mt-1.5 flex justify-between text-sm">
                <span className="text-muted">Compressed Size:</span>
                <span className="font-bold text-success">
                  {isProcessing ? 'Compressing...' : formatBytes(compressedSize)}
                </span>
              </div>
              {!isProcessing && savings > 0 && (
                <div className="mt-2 rounded-lg bg-emerald-100/80 px-2.5 py-1 text-center text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                  Saved {savings}% file size
                </div>
              )}
            </div>

            {compressedUrl && (
              <a
                href={compressedUrl}
                download={`compressed-${originalFile.name.replace(/\.[^.]+$/, '')}.${
                  format === 'image/webp' ? 'webp' : 'jpg'
                }`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                <Download className="h-4 w-4" />
                <span>Download Compressed Image</span>
              </a>
            )}
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="text-center">
              <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
                <ImageDown className="h-4 w-4" />
                <span>Live Preview</span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={compressedUrl || previewUrl}
                alt="Compressed preview"
                className="max-h-[360px] rounded-xl object-contain shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
