'use client';

import React, { useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Upload } from 'lucide-react';

const BackgroundRemoverStudio = dynamic(
  () => import('./background-remover/BackgroundRemoverStudio').then((m) => m.BackgroundRemoverStudio),
  { ssr: false }
);

export function BackgroundRemoverTool({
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

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg('');
    const valid = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) {
      setErrorMsg('Please select valid image files (JPG, PNG, or WebP).');
      return;
    }
    setFiles(valid);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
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
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-16 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-100 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400">
              <Upload className="h-7 w-7" />
            </div>
            <p className="font-heading text-lg font-bold text-[#0F172A] dark:text-white">
              Drag &amp; drop or click to upload an image
            </p>
            <p className="mt-1 text-sm text-muted">
              AI-powered subject segmentation &middot; 100% browser-side &amp; private
            </p>
          </div>
        )
      ) : (
        <BackgroundRemoverStudio initialFiles={files} onResetAll={() => setFiles([])} />
      )}
    </div>
  );
}
