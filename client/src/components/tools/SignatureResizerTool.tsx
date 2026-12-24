'use client';

import React, { useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import { Upload } from 'lucide-react';

const SignatureStudio = dynamic(
  () => import('./signature-resizer/SignatureStudio').then((m) => m.SignatureStudio),
  { ssr: false }
);

export function SignatureResizerTool({
  customEmptyState,
}: {
  customEmptyState?: (
    openFilePicker: () => void,
    handleDrop: (e: React.DragEvent) => void,
    openDrawMode: () => void
  ) => React.ReactNode;
} = {}) {
  const [file, setFile] = useState<File | null>(null);
  const [drawRequested, setDrawRequested] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const openFilePicker = () => fileInputRef.current?.click();
  const openDrawMode = () => setDrawRequested(true);

  const handleSelected = (fileList: FileList | null) => {
    setErrorMsg('');
    const selected = fileList?.[0];
    if (!selected || !selected.type.startsWith('image/')) {
      setErrorMsg('Please select a valid signature image (JPG, PNG, or WebP).');
      return;
    }
    setFile(selected);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleSelected(e.dataTransfer.files);
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          handleSelected(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
      />
      {errorMsg && (
        <div className="mx-auto max-w-[1440px] rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {errorMsg}
        </div>
      )}
      {!file && !drawRequested ? (
        customEmptyState ? (
          customEmptyState(openFilePicker, handleDrop, openDrawMode)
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
              Click or drag &amp; drop your signature image
            </p>
            <p className="mt-1 text-xs text-muted">
              Supports JPG, PNG, WebP &bull; Auto-clean background &amp; exact KB sizing
            </p>
          </div>
        )
      ) : (
        <SignatureStudio
          initialFile={file}
          initialMode={drawRequested ? 'draw' : 'upload'}
          onResetAll={() => {
            setFile(null);
            setDrawRequested(false);
          }}
        />
      )}
    </div>
  );
}
