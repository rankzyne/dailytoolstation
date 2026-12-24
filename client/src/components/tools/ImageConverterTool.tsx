'use client';

import React, { useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Upload } from 'lucide-react';

const ImageConverterStudio = dynamic(
  () => import('./image-converter/ImageConverterStudio').then((m) => m.ImageConverterStudio),
  { ssr: false }
);

export function ImageConverterTool({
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
    setErrorMsg('');
    const valid = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (valid.length === 0) {
      setErrorMsg('Please select valid image files (JPG, PNG, WebP, BMP, or GIF).');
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
        onChange={(e) => {
          handleFiles(e.target.files);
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
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Upload className="h-6 w-6" />
            </div>
            <p className="font-heading text-base font-bold text-heading dark:text-white">
              Click or drag &amp; drop images to convert
            </p>
            <p className="mt-1 text-xs text-muted">
              Convert between WebP, JPG, and PNG with batch ZIP export
            </p>
          </div>
        )
      ) : (
        <ImageConverterStudio initialFiles={files} onResetAll={() => setFiles([])} />
      )}
    </div>
  );
}
