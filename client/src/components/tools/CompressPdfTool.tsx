'use client';

import React, { useState, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Upload, Download, FileArchive } from 'lucide-react';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

export function CompressPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [compressedUrl, setCompressedUrl] = useState('');
  const [compressedSize, setCompressedSize] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setIsProcessing(true);
    setError('');
    setCompressedUrl('');

    try {
      const bytes = await selected.arrayBuffer();
      const pdfDoc = await PDFDocument.load(bytes);
      pdfDoc.setTitle('');
      pdfDoc.setAuthor('');
      pdfDoc.setSubject('');
      pdfDoc.setKeywords([]);
      pdfDoc.setProducer('ToolNest');
      pdfDoc.setCreator('ToolNest');

      const optimizedBytes = await pdfDoc.save({ useObjectStreams: true });
      const blob = new Blob([new Uint8Array(optimizedBytes)], { type: 'application/pdf' });
      setCompressedSize(blob.size);
      setCompressedUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
    } catch {
      setError('Could not optimize this PDF. Make sure it is not password-protected.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        onClick={() => fileInputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
      >
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
          <Upload className="h-6 w-6" />
        </div>
        <p className="font-heading text-base font-bold text-heading dark:text-white">
          Select a PDF file to optimize &amp; compress
        </p>
        <p className="mt-1 text-xs text-muted">
          Strips redundant metadata and compresses object streams in-browser
        </p>
        <input ref={fileInputRef} type="file" accept="application/pdf" onChange={handleFile} className="hidden" />
      </div>

      {file && (
        <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <FileArchive className="h-5 w-5 text-rose-600" />
            <p className="truncate text-sm font-semibold text-heading dark:text-white">{file.name}</p>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 text-sm dark:bg-slate-800/60">
            <div className="flex justify-between">
              <span className="text-muted">Original Size:</span>
              <span className="font-semibold text-heading dark:text-white">{formatBytes(file.size)}</span>
            </div>
            <div className="mt-1.5 flex justify-between">
              <span className="text-muted">Optimized Size:</span>
              <span className="font-bold text-success">
                {isProcessing ? 'Optimizing...' : formatBytes(compressedSize)}
              </span>
            </div>
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          {compressedUrl && (
            <a
              href={compressedUrl}
              download={`optimized-${file.name}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
            >
              <Download className="h-4 w-4" />
              <span>Download Optimized PDF</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
