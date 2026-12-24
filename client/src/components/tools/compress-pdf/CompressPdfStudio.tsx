'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  Plus,
  Trash2,
  Download,
  Loader2,
  Eye,
  X,
  ZoomIn,
  ZoomOut,
  FileText,
  Archive,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

type PresetMode = 'high' | 'balanced' | 'maximum';

interface PdfCompressItem {
  id: string;
  file: File;
  name: string;
  origSize: number;
  pageCount: number;
  bytes: ArrayBuffer;
  thumbUrl?: string;
  status: 'idle' | 'compressing' | 'done' | 'error';
  compressedSize?: number;
  compressedUrl?: string;
  errorMsg?: string;
}

interface Props {
  initialFiles: File[];
  onResetAll: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function CompressPdfStudio({ initialFiles, onResetAll }: Props) {
  const [items, setItems] = useState<PdfCompressItem[]>([]);
  const [preset, setPreset] = useState<PresetMode>('balanced');
  const [quality, setQuality] = useState<number>(78);
  const [dpi, setDpi] = useState<number>(150);
  const [removeMeta, setRemoveMeta] = useState<boolean>(true);
  const [isBatchRunning, setIsBatchRunning] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [previewItem, setPreviewItem] = useState<PdfCompressItem | null>(null);
  const [previewZoom, setPreviewZoom] = useState<number>(1);

  const addMoreRef = useRef<HTMLInputElement>(null);
  const loadedKeysRef = useRef<Set<string>>(new Set());
  const pdfjsRef = useRef<typeof import('pdfjs-dist') | null>(null);

  const getPdfJs = useCallback(async () => {
    if (pdfjsRef.current) return pdfjsRef.current;
    const pdfjs = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
    pdfjsRef.current = pdfjs;
    return pdfjs;
  }, []);

  const renderFirstPageThumb = useCallback(
    async (bytes: ArrayBuffer): Promise<string> => {
      try {
        const pdfjs = await getPdfJs();
        const task = pdfjs.getDocument({ data: bytes.slice(0) });
        const pdf = await task.promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 0.5 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        const ctx = canvas.getContext('2d');
        if (ctx) await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        const url = canvas.toDataURL('image/jpeg', 0.75);
        await task.destroy();
        return url;
      } catch {
        return '';
      }
    },
    [getPdfJs]
  );

  const loadFiles = useCallback(
    async (fileList: File[]) => {
      setErrorMsg('');
      const newRecords: PdfCompressItem[] = [];
      for (const file of fileList) {
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) continue;
        const id = `${file.name}-${file.size}-${file.lastModified}`;
        if (loadedKeysRef.current.has(id)) continue;
        loadedKeysRef.current.add(id);

        try {
          const bytes = await file.arrayBuffer();
          const doc = await PDFDocument.load(bytes);
          const pageCount = doc.getPageCount();
          const thumbUrl = await renderFirstPageThumb(bytes);
          newRecords.push({
            id,
            file,
            name: file.name,
            origSize: file.size,
            pageCount,
            bytes,
            thumbUrl,
            status: 'idle',
          });
        } catch {
          loadedKeysRef.current.delete(id);
          setErrorMsg(`Could not open "${file.name}". It may be corrupted or password-protected.`);
        }
      }
      if (newRecords.length > 0) {
        setItems((prev) => [...prev, ...newRecords]);
      }
    },
    [renderFirstPageThumb]
  );

  useEffect(() => {
    if (initialFiles.length > 0) loadFiles(initialFiles);
    return () => {
      setItems((prev) => {
        prev.forEach((it) => {
          if (it.compressedUrl) URL.revokeObjectURL(it.compressedUrl);
        });
        return [];
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyPreset = (mode: PresetMode) => {
    setPreset(mode);
    if (mode === 'high') {
      setQuality(92);
      setDpi(300);
    } else if (mode === 'balanced') {
      setQuality(78);
      setDpi(150);
    } else {
      setQuality(55);
      setDpi(96);
    }
  };

  const compressSingleItem = useCallback(
    async (item: PdfCompressItem) => {
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, status: 'compressing', errorMsg: '' } : x))
      );

      try {
        let outBytes: Uint8Array;

        if (preset === 'high') {
          // Lossless stream & metadata optimization
          const pdfDoc = await PDFDocument.load(item.bytes);
          if (removeMeta) {
            pdfDoc.setTitle('');
            pdfDoc.setAuthor('');
            pdfDoc.setSubject('');
            pdfDoc.setKeywords([]);
            pdfDoc.setProducer('DailyToolStation');
            pdfDoc.setCreator('DailyToolStation');
          }
          outBytes = await pdfDoc.save({ useObjectStreams: true });
        } else {
          // Re-render pages at target DPI & JPEG quality for genuine size reduction on image-heavy PDFs
          const pdfjs = await getPdfJs();
          const task = pdfjs.getDocument({ data: item.bytes.slice(0) });
          const srcPdf = await task.promise;
          const outPdf = await PDFDocument.create();
          const scale = dpi / 72;

          for (let i = 1; i <= srcPdf.numPages; i++) {
            const page = await srcPdf.getPage(i);
            const vp = page.getViewport({ scale });
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(vp.width));
            canvas.height = Math.max(1, Math.round(vp.height));
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
            }
            const jpgBlob = await new Promise<Blob | null>((r) =>
              canvas.toBlob(r, 'image/jpeg', quality / 100)
            );
            if (jpgBlob) {
              const jpgBytes = await jpgBlob.arrayBuffer();
              const embedded = await outPdf.embedJpg(jpgBytes);
              const origVp = page.getViewport({ scale: 1 });
              const outPage = outPdf.addPage([origVp.width, origVp.height]);
              outPage.drawImage(embedded, {
                x: 0,
                y: 0,
                width: origVp.width,
                height: origVp.height,
              });
            }
          }
          await task.destroy();
          outBytes = await outPdf.save({ useObjectStreams: true });
        }

        const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);

        setItems((prev) =>
          prev.map((x) => {
            if (x.id !== item.id) return x;
            if (x.compressedUrl) URL.revokeObjectURL(x.compressedUrl);
            return {
              ...x,
              status: 'done',
              compressedSize: blob.size,
              compressedUrl: url,
            };
          })
        );
      } catch {
        setItems((prev) =>
          prev.map((x) =>
            x.id === item.id
              ? { ...x, status: 'error', errorMsg: 'Compression failed for this PDF.' }
              : x
          )
        );
      }
    },
    [dpi, getPdfJs, preset, quality, removeMeta]
  );

  const handleCompressAll = async () => {
    setIsBatchRunning(true);
    try {
      for (const item of items) {
        await compressSingleItem(item);
      }
    } finally {
      setIsBatchRunning(false);
    }
  };

  const handleDownloadZip = async () => {
    const doneItems = items.filter((i) => i.compressedUrl);
    if (doneItems.length === 0) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const item of doneItems) {
      if (!item.compressedUrl) continue;
      const res = await fetch(item.compressedUrl);
      const blob = await res.blob();
      zip.file(`compressed-${item.name}`, blob);
    }
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dailytoolstation-compressed-pdfs.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1440px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950">
      {errorMsg && (
        <div className="flex items-center gap-2 border-b border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => addMoreRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add PDFs</span>
          </button>
          <input
            ref={addMoreRef}
            type="file"
            accept="application/pdf"
            multiple
            onChange={(e) => {
              if (e.target.files) loadFiles(Array.from(e.target.files));
              e.target.value = '';
            }}
            className="hidden"
          />
          <span className="text-xs font-semibold text-muted">
            {items.length} {items.length === 1 ? 'document' : 'documents'}
          </span>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
        >
          Clear All
        </button>
      </div>

      {/* Main Workspace + Right Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px]">
        <div className="min-h-[380px] bg-[#F8FAFF] p-4 sm:p-6 dark:bg-slate-900">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => {
              const savedPct =
                item.compressedSize !== undefined
                  ? Math.round(((item.origSize - item.compressedSize) / item.origSize) * 100)
                  : null;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-950"
                >
                  <div className="flex items-start gap-3">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      {item.thumbUrl ? (
                        <img src={item.thumbUrl} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <FileText className="m-auto h-full w-6 text-slate-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#0F172A] dark:text-white">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} &bull;{' '}
                        {formatBytes(item.origSize)}
                      </p>

                      {item.status === 'compressing' && (
                        <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Compressing...
                        </span>
                      )}
                      {item.status === 'done' && item.compressedSize !== undefined && (
                        <div className="mt-2 flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>
                            {formatBytes(item.compressedSize)}
                            {savedPct !== null && savedPct > 0 ? ` (-${savedPct}%)` : ' (Optimized)'}
                          </span>
                        </div>
                      )}
                      {item.status === 'error' && (
                        <p className="mt-2 text-xs font-semibold text-red-600">{item.errorMsg}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Preview</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      {item.compressedUrl && (
                        <a
                          href={item.compressedUrl}
                          download={`compressed-${item.name}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Save</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          loadedKeysRef.current.delete(item.id);
                          if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl);
                          setItems((prev) => prev.filter((x) => x.id !== item.id));
                        }}
                        className="rounded-lg border border-slate-200 p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Settings Panel */}
        <div className="flex flex-col justify-between border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Compression Settings
            </h3>

            <div className="space-y-2">
              {(
                [
                  {
                    id: 'high',
                    title: 'High Quality (Lossless)',
                    desc: 'Preserves 100% text, vectors & resolution',
                  },
                  {
                    id: 'balanced',
                    title: 'Balanced (Recommended)',
                    desc: '150 DPI • Ideal for email & sharing',
                  },
                  {
                    id: 'maximum',
                    title: 'Maximum Compression',
                    desc: '96 DPI • Smallest file size',
                  },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    preset === p.id
                      ? 'border-[#2563EB] bg-blue-50/70'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-xs font-bold text-[#0F172A]">{p.title}</p>
                  <p className="mt-0.5 text-[11px] text-muted">{p.desc}</p>
                </button>
              ))}
            </div>

            {preset !== 'high' && (
              <div className="space-y-3 border-t border-slate-100 pt-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Image Quality</span>
                    <span>{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={30}
                    max={95}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold">Resolution (DPI)</label>
                  <div className="mt-1 grid grid-cols-4 gap-1">
                    {[72, 96, 150, 200].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDpi(d)}
                        className={`rounded-lg border py-1 text-xs font-semibold ${
                          dpi === d ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <label className="flex items-center gap-2 border-t border-slate-100 pt-3 text-xs font-semibold">
              <input
                type="checkbox"
                checked={removeMeta}
                onChange={(e) => setRemoveMeta(e.target.checked)}
              />
              <span>Remove Metadata</span>
            </label>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={handleCompressAll}
              disabled={isBatchRunning || items.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] py-3 text-xs font-bold text-white shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {isBatchRunning ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>{isBatchRunning ? 'Compressing...' : 'Compress PDF'}</span>
            </button>

            {items.filter((i) => i.compressedUrl).length > 1 && (
              <button
                type="button"
                onClick={handleDownloadZip}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0F172A] py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Archive className="h-4 w-4" />
                <span>Download All (ZIP)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <span className="text-sm font-bold text-[#0F172A]">{previewItem.name} (Page 1)</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.max(0.5, +(z - 0.2).toFixed(2)))}
                  className="rounded-lg border p-1.5"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(2)))}
                  className="rounded-lg border p-1.5"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="rounded-lg border p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-100 p-6">
              {previewItem.thumbUrl && (
                <img
                  src={previewItem.thumbUrl}
                  alt={previewItem.name}
                  style={{ transform: `scale(${previewZoom})` }}
                  className="max-h-[65vh] rounded shadow-lg"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
