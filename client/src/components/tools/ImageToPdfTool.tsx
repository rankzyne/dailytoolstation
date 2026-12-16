'use client';

import React, { useState, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Upload, Download, Trash2, FileImage } from 'lucide-react';

export function ImageToPdfTool() {
  const [images, setImages] = useState<File[]>([]);
  const [isConverting, setIsConverting] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (selected.length > 0) {
      setImages((prev) => [...prev, ...selected]);
      setPdfUrl('');
      setError('');
    }
  };

  const handleConvert = async () => {
    if (images.length === 0) return;
    setIsConverting(true);
    setError('');
    try {
      const pdfDoc = await PDFDocument.create();
      for (const file of images) {
        const bytes = await file.arrayBuffer();
        const isPng = file.type === 'image/png';
        const isJpg = file.type === 'image/jpeg' || file.type === 'image/jpg';

        let embedded;
        if (isPng) {
          embedded = await pdfDoc.embedPng(bytes);
        } else if (isJpg) {
          embedded = await pdfDoc.embedJpg(bytes);
        } else {
          // Convert WebP/other to PNG via canvas first
          const bitmap = await createImageBitmap(file);
          const canvas = document.createElement('canvas');
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(bitmap, 0, 0);
          const pngBlob = await new Promise<Blob | null>((res) =>
            canvas.toBlob(res, 'image/png')
          );
          if (!pngBlob) continue;
          embedded = await pdfDoc.embedPng(await pngBlob.arrayBuffer());
        }

        const page = pdfDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, {
          x: 0,
          y: 0,
          width: embedded.width,
          height: embedded.height,
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
    } catch {
      setError('Failed to convert images to PDF. Please try standard JPG or PNG files.');
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        onClick={() => fileInputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-10 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <Upload className="h-6 w-6" />
        </div>
        <p className="font-heading text-base font-bold text-heading dark:text-white">
          Click to select images (JPG, PNG, WebP)
        </p>
        <p className="mt-1 text-xs text-muted">
          Combine one or more images into a single PDF document
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleAddImages}
          className="hidden"
        />
      </div>

      {images.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-sm font-bold text-heading dark:text-white">
              Selected Images ({images.length})
            </h3>
          </div>
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {images.map((img, idx) => (
              <li key={`${img.name}-${idx}`} className="flex items-center justify-between py-2 text-sm">
                <span className="truncate text-body dark:text-slate-300">
                  {idx + 1}. {img.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setImages((prev) => prev.filter((_, i) => i !== idx));
                    setPdfUrl('');
                  }}
                  aria-label="Remove image"
                  className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleConvert}
              disabled={isConverting}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
            >
              <FileImage className="h-4 w-4" />
              <span>{isConverting ? 'Converting...' : 'Create PDF'}</span>
            </button>

            {pdfUrl && (
              <a
                href={pdfUrl}
                download="toolnest-images.pdf"
                className="inline-flex items-center gap-2 rounded-xl bg-success px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
              >
                <Download className="h-4 w-4" />
                <span>Download PDF</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
