'use client';

import React, { useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Upload } from 'lucide-react';

const CompressPdfStudio = dynamic(
  () => import('./compress-pdf/CompressPdfStudio').then((m) => m.CompressPdfStudio),
  { ssr: false }
);

export function CompressPdfTool({
  customEmptyState,
}: {
  customEmptyState?: (
    openFilePicker: () => void,
    handleDrop: (e: React.DragEvent) => void
  ) => React.ReactNode;
} = {}) {
  const [files, setFiles] = useState<File[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => fileInputRef.current?.click();

  const addPdfFiles = (fileList: FileList | null) => {
    setErrorMsg('');
    const selected = Array.from(fileList || []).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (selected.length === 0) {
      setErrorMsg('Please select valid PDF files.');
      return;
    }
    setFiles(selected);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    addPdfFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        multiple
        onChange={(e) => {
          addPdfFiles(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
      />
      {errorMsg && (
        <div className="mx-auto max-w-[1440px] rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {errorMsg}
        </div>
      )}
      {files.length === 0 ? (
        customEmptyState ? (
          customEmptyState(openFilePicker, handleDrop)
        ) : (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={openFilePicker}
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <Upload className="h-6 w-6" />
            </div>
            <p className="font-heading text-base font-bold text-heading dark:text-white">
              Click or drag &amp; drop PDF files to compress
            </p>
            <p className="mt-1 text-xs text-muted">
              High Quality, Balanced, and Maximum compression presets
            </p>
          </div>
        )
      ) : (
        <CompressPdfStudio initialFiles={files} onResetAll={() => setFiles([])} />
      )}
    </div>
  );
}
