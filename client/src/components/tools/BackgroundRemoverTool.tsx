'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, RotateCcw, Eye } from 'lucide-react';

export function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string>('');
  const [tolerance, setTolerance] = useState<number>(38);
  const [bgMode, setBgMode] = useState<'transparent' | 'white' | 'blue' | 'custom'>('transparent');
  const [customColor, setCustomColor] = useState<string>('#F1F5F9');
  const [showOriginal, setShowOriginal] = useState<boolean>(false);
  const [resultUrl, setResultUrl] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hexToRgb = (hex: string) => {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  };

  const processBg = (
    image: HTMLImageElement,
    tol: number,
    mode: 'transparent' | 'white' | 'blue' | 'custom',
    customHex: string
  ) => {
    setIsProcessing(true);
    const canvas = document.createElement('canvas');
    // Cap processing dimension at 1600px for instant performance
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(image.width, image.height));
    const w = Math.round(image.width * scale);
    const h = Math.round(image.height * scale);
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsProcessing(false);
      return;
    }

    ctx.drawImage(image, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;
    const totalPixels = w * h;
    const visited = new Uint8Array(totalPixels);
    const isBg = new Uint8Array(totalPixels);

    const threshold = tol * 2.4;
    const softBand = 18;

    // BFS flood-fill from all 4 edges so we only remove connected background
    const queue = new Int32Array(totalPixels);
    let head = 0;
    let tail = 0;

    const pushSeed = (x: number, y: number) => {
      const idx = y * w + x;
      if (!visited[idx]) {
        visited[idx] = 1;
        isBg[idx] = 1;
        queue[tail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      pushSeed(x, 0);
      pushSeed(x, h - 1);
    }
    for (let y = 1; y < h - 1; y++) {
      pushSeed(0, y);
      pushSeed(w - 1, y);
    }

    const dx = [1, -1, 0, 0];
    const dy = [0, 0, 1, -1];

    while (head < tail) {
      const curr = queue[head++];
      const cx = curr % w;
      const cy = (curr - cx) / w;
      const cOff = curr * 4;
      const cr = data[cOff];
      const cg = data[cOff + 1];
      const cb = data[cOff + 2];

      for (let d = 0; d < 4; d++) {
        const nx = cx + dx[d];
        const ny = cy + dy[d];
        if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
        const nIdx = ny * w + nx;
        if (visited[nIdx]) continue;

        const nOff = nIdx * 4;
        const dr = data[nOff] - cr;
        const dg = data[nOff + 1] - cg;
        const db = data[nOff + 2] - cb;
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);

        // Compare against neighbor AND top-left seed for gradient backgrounds
        const sdr = data[nOff] - data[0];
        const sdg = data[nOff + 1] - data[1];
        const sdb = data[nOff + 2] - data[2];
        const seedDist = Math.sqrt(sdr * sdr + sdg * sdg + sdb * sdb);

        if (dist <= threshold * 0.45 || seedDist <= threshold) {
          visited[nIdx] = 1;
          isBg[nIdx] = 1;
          queue[tail++] = nIdx;
        }
      }
    }

    const [repR, repG, repB] =
      mode === 'white'
        ? [255, 255, 255]
        : mode === 'blue'
          ? [239, 246, 255]
          : mode === 'custom'
            ? hexToRgb(customHex)
            : [0, 0, 0];

    for (let i = 0; i < totalPixels; i++) {
      const off = i * 4;
      if (isBg[i]) {
        if (mode === 'transparent') {
          data[off + 3] = 0;
        } else {
          data[off] = repR;
          data[off + 1] = repG;
          data[off + 2] = repB;
        }
      } else if (mode === 'transparent') {
        // Soften 1px border around subject
        const x = i % w;
        const y = (i - x) / w;
        let bgNeighbors = 0;
        for (let d = 0; d < 4; d++) {
          const nx = x + dx[d];
          const ny = y + dy[d];
          if (nx >= 0 && nx < w && ny >= 0 && ny < h && isBg[ny * w + nx]) {
            bgNeighbors++;
          }
        }
        if (bgNeighbors > 0) {
          data[off + 3] = Math.max(0, 255 - bgNeighbors * (softBand * 2));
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
      setIsProcessing(false);
    }, 'image/png');
  };

  const scheduleProcess = (
    image: HTMLImageElement,
    tol: number,
    mode: 'transparent' | 'white' | 'blue' | 'custom',
    customHex: string
  ) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      processBg(image, tol, mode, customHex);
    }, 120);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    const objUrl = URL.createObjectURL(selected);
    setOriginalUrl(objUrl);
    const img = new window.Image();
    img.onload = () => {
      setImgEl(img);
      processBg(img, tolerance, bgMode, customColor);
    };
    img.src = objUrl;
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
            Edge-aware flood-fill segmentation &middot; Instant transparent PNG download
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
                  setOriginalUrl('');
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
                max={95}
                value={tolerance}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setTolerance(val);
                  if (imgEl) scheduleProcess(imgEl, val, bgMode, customColor);
                }}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-body dark:text-slate-300">
                Replacement Background
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(['transparent', 'white', 'blue', 'custom'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setBgMode(m);
                      if (imgEl) processBg(imgEl, tolerance, m, customColor);
                    }}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-semibold capitalize transition-colors ${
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

            {bgMode === 'custom' && (
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-muted">Pick Color:</label>
                <input
                  type="color"
                  value={customColor}
                  onChange={(e) => {
                    const c = e.target.value;
                    setCustomColor(c);
                    if (imgEl) scheduleProcess(imgEl, tolerance, 'custom', c);
                  }}
                  className="h-9 w-16 cursor-pointer rounded-lg border border-slate-200 p-0.5"
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowOriginal((prev) => !prev)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-body hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>{showOriginal ? 'Show Processed Result' : 'Compare Original'}</span>
            </button>

            {resultUrl && (
              <a
                href={resultUrl}
                download={`nobg-${file.name.replace(/\.[^.]+$/, '')}.png`}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
              >
                <Download className="h-4 w-4" />
                <span>{isProcessing ? 'Processing...' : 'Download PNG'}</span>
              </a>
            )}
          </div>

          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-[linear-gradient(45deg,#f1f5f9_25%,transparent_25%),linear-gradient(-45deg,#f1f5f9_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#f1f5f9_75%),linear-gradient(-45deg,transparent_75%,#f1f5f9_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0] p-4 lg:col-span-7 dark:border-slate-800">
            {(showOriginal ? originalUrl : resultUrl) && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={showOriginal ? originalUrl : resultUrl}
                alt={showOriginal ? 'Original image' : 'Background removed preview'}
                className="max-h-[380px] rounded-xl object-contain"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
