'use client';

import React, { useState, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Upload, Download, Images } from 'lucide-react';

export function PdfToImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [splitUrls, setSplitUrls] = useState<{ page: number; url: string }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setIsProcessing(true);
    setError('');
    setSplitUrls([]);

    try {
      const bytes = await selected.arrayBuffer();
      const pdfDoc = await PDFDocument.load(bytes);
      const count = pdfDoc.getPageCount();
      setPageCount(count);

      const results: { page: number; url: string }[] = [];
      for (let i = 0; i < Math.min(count, 20); i++) {
        const singlePdf = await PDFDocument.create();
        const [copied] = await singlePdf.copyPages(pdfDoc, [i]);
        singlePdf.addPage(copied);
        const pageBytes = await singlePdf.save();
        const blob = new Blob([new Uint8Array(pageBytes)], { type: 'application/pdf' });
        results.push({ page: i + 1, url: URL.createObjectURL(blob) });
      }
      setSplitUrls(results);
    } catch {
      setError('Could not read this PDF. Make sure it is not password-protected.');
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
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
          <Upload className="h-6 w-6" />
        </div>
        <p className="font-heading text-base font-bold text-heading dark:text-white">
          Select a PDF to extract pages
        </p>
        <p className="mt-1 text-xs text-muted">
          Extracts individual pages from your PDF document (up to 20 pages)
        </p>
        <input ref={fileInputRef} type="file" accept="application/pdf" onChange={handleFile} className="hidden" />
      </div>

      {file && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Images className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-bold text-heading dark:text-white">
                {file.name} ({pageCount} pages)
              </span>
            </div>
            {isProcessing && <span className="text-xs text-primary">Extracting...</span>}
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          {splitUrls.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {splitUrls.map((item) => (
                <a
                  key={item.page}
                  href={item.url}
                  download={`page-${item.page}-${file.name}`}
                  className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-heading transition-colors hover:border-primary hover:bg-surface-blue dark:border-slate-700 dark:text-white"
                >
                  <span>Page {item.page}</span>
                  <Download className="h-3.5 w-3.5 text-primary" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
