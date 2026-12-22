'use client';

import React, { useState, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import { Upload, Download, Scissors, RotateCcw } from 'lucide-react';

export function SplitPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [rangeInput, setRangeInput] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (selected: File) => {
    setFile(selected);
    setError('');
    try {
      const bytes = await selected.arrayBuffer();
      const pdf = await PDFDocument.load(bytes);
      const count = pdf.getPageCount();
      setPageCount(count);
      setRangeInput(`1-${count}`);
    } catch {
      setError('Could not read this PDF. Make sure it is not password-protected.');
      setPageCount(0);
    }
  };

  const parseRanges = (input: string, max: number): number[] => {
    const pages = new Set<number>();
    input
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
      .forEach((part) => {
        if (part.includes('-')) {
          const [startStr, endStr] = part.split('-');
          const start = Math.max(1, Number(startStr));
          const end = Math.min(max, Number(endStr));
          if (!isNaN(start) && !isNaN(end) && start <= end) {
            for (let i = start; i <= end; i++) pages.add(i - 1);
          }
        } else {
          const num = Number(part);
          if (!isNaN(num) && num >= 1 && num <= max) pages.add(num - 1);
        }
      });
    return Array.from(pages).sort((a, b) => a - b);
  };

  const handleExtractRange = async () => {
    if (!file || pageCount === 0) return;
    const indices = parseRanges(rangeInput, pageCount);
    if (indices.length === 0) {
      setError(`Enter valid page numbers between 1 and ${pageCount} (e.g. 1-3, 5).`);
      return;
    }
    setIsProcessing(true);
    setError('');
    try {
      const bytes = await file.arrayBuffer();
      const srcPdf = await PDFDocument.load(bytes);
      const outPdf = await PDFDocument.create();
      const copied = await outPdf.copyPages(srcPdf, indices);
      copied.forEach((p) => outPdf.addPage(p));
      const outBytes = await outPdf.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `split-${file.name}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Failed to split PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSplitAllZip = async () => {
    if (!file || pageCount === 0) return;
    setIsProcessing(true);
    setError('');
    try {
      const bytes = await file.arrayBuffer();
      const srcPdf = await PDFDocument.load(bytes);
      const zip = new JSZip();
      for (let i = 0; i < pageCount; i++) {
        const single = await PDFDocument.create();
        const [copied] = await single.copyPages(srcPdf, [i]);
        single.addPage(copied);
        const pageBytes = await single.save();
        zip.file(`page-${i + 1}.pdf`, pageBytes);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `all-pages-${file.name.replace(/\.pdf$/i, '')}.zip`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Failed to split PDF into individual pages.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {!file ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <Upload className="h-6 w-6" />
          </div>
          <p className="font-heading text-base font-bold text-[#0F172A] dark:text-white">
            Select a PDF file to split
          </p>
          <p className="mt-1 text-xs text-muted">
            Extract custom page ranges or split every page into a ZIP
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFile(f);
            }}
            className="hidden"
          />
        </div>
      ) : (
        <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-[#0F172A] dark:text-white">{file.name}</p>
              <p className="text-xs text-muted">{pageCount} total pages</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setPageCount(0);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-heading"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-muted">
              Page Ranges to Extract (e.g. 1-3, 5)
            </label>
            <input
              type="text"
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              placeholder="1-3, 5"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleExtractRange}
              disabled={isProcessing || pageCount === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              <Scissors className="h-4 w-4" />
              <span>{isProcessing ? 'Splitting...' : 'Extract Range (PDF)'}</span>
            </button>
            <button
              type="button"
              onClick={handleSplitAllZip}
              disabled={isProcessing || pageCount === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-primary/40 px-4 py-3 text-sm font-bold text-primary hover:bg-surface-blue disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Split All Pages (ZIP)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
