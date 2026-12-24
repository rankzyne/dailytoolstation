'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  CheckSquare,
  Square,
  RotateCw,
  Eye,
  Download,
  Loader2,
  Archive,
  X,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';

type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';
type ConvertMode = 'individual' | 'long';

interface PdfPageItem {
  id: string;
  fileId: string;
  fileName: string;
  pageIndex: number; // 0-based
  rotation: number;
  selected: boolean;
  thumbUrl?: string;
  convertedUrl?: string;
  convertedSize?: number;
  convertedExt?: string;
}

interface PdfSource {
  id: string;
  name: string;
  bytes: ArrayBuffer;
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

export function PdfToImageStudio({ initialFiles, onResetAll }: Props) {
  const [sources, setSources] = useState<PdfSource[]>([]);
  const [pages, setPages] = useState<PdfPageItem[]>([]);
  const [format, setFormat] = useState<OutputFormat>('image/jpeg');
  const [dpi, setDpi] = useState<number>(150);
  const [quality, setQuality] = useState<number>(90);
  const [convertMode, setConvertMode] = useState<ConvertMode>('individual');
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [statusText, setStatusText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [longImageUrl, setLongImageUrl] = useState<string>('');

  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [previewImgUrl, setPreviewImgUrl] = useState<string>('');
  const [previewZoom, setPreviewZoom] = useState<number>(1);

  const addMoreRef = useRef<HTMLInputElement>(null);
  const loadedKeysRef = useRef<Set<string>>(new Set());
  const thumbCacheRef = useRef<Map<string, string>>(new Map());
  const pdfjsRef = useRef<typeof import('pdfjs-dist') | null>(null);
  const cancelConvertRef = useRef<boolean>(false);

  const getPdfJs = useCallback(async () => {
    if (pdfjsRef.current) return pdfjsRef.current;
    const pdfjs = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
    pdfjsRef.current = pdfjs;
    return pdfjs;
  }, []);

  const renderPageToDataUrl = useCallback(
    async (bytes: ArrayBuffer, pageIndex: number, scale: number, cacheKey?: string): Promise<string> => {
      if (cacheKey) {
        const cached = thumbCacheRef.current.get(cacheKey);
        if (cached) return cached;
      }
      const pdfjs = await getPdfJs();
      const task = pdfjs.getDocument({ data: bytes.slice(0) });
      const pdf = await task.promise;
      const page = await pdf.getPage(pageIndex + 1);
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
      const url = canvas.toDataURL('image/jpeg', 0.78);
      if (cacheKey) thumbCacheRef.current.set(cacheKey, url);
      await task.destroy();
      return url;
    },
    [getPdfJs]
  );

  const loadFiles = useCallback(
    async (fileList: File[]) => {
      setErrorMsg('');
      const newSources: PdfSource[] = [];
      const newPages: PdfPageItem[] = [];

      for (const file of fileList) {
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) continue;
        const fileId = `${file.name}-${file.size}-${file.lastModified}`;
        if (loadedKeysRef.current.has(fileId)) continue;
        loadedKeysRef.current.add(fileId);

        try {
          setStatusText(`Loading ${file.name}...`);
          const bytes = await file.arrayBuffer();
          const pdfjs = await getPdfJs();
          const task = pdfjs.getDocument({ data: bytes.slice(0) });
          const pdf = await task.promise;
          const numPages = pdf.numPages;
          await task.destroy();

          newSources.push({ id: fileId, name: file.name, bytes });
          for (let i = 0; i < numPages; i++) {
            newPages.push({
              id: `${fileId}-${i}`,
              fileId,
              fileName: file.name,
              pageIndex: i,
              rotation: 0,
              selected: true,
              thumbUrl: thumbCacheRef.current.get(`${fileId}-${i}`),
            });
          }
        } catch {
          loadedKeysRef.current.delete(fileId);
          setErrorMsg(`Could not open "${file.name}". It may be corrupted or password-protected.`);
        }
      }

      setStatusText('');
      if (newSources.length > 0) {
        setSources((prev) => [...prev, ...newSources]);
        setPages((prev) => [...prev, ...newPages]);

        // Lazy-render thumbnails
        for (const src of newSources) {
          const srcPages = newPages.filter((p) => p.fileId === src.id);
          for (const p of srcPages) {
            renderPageToDataUrl(src.bytes, p.pageIndex, 0.45, p.id).then((url) => {
              setPages((prev) =>
                prev.map((x) => (x.id === p.id && !x.thumbUrl ? { ...x, thumbUrl: url } : x))
              );
            });
          }
        }
      }
    },
    [getPdfJs, renderPageToDataUrl]
  );

  useEffect(() => {
    if (initialFiles.length > 0) loadFiles(initialFiles);
    return () => {
      setPages((prev) => {
        prev.forEach((p) => {
          if (p.convertedUrl) URL.revokeObjectURL(p.convertedUrl);
        });
        return [];
      });
      setLongImageUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return '';
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (previewIdx === null) return;
    const p = pages[previewIdx];
    if (!p) return;
    const src = sources.find((s) => s.id === p.fileId);
    if (!src) return;
    renderPageToDataUrl(src.bytes, p.pageIndex, 1.4, `${p.id}-hi`).then(setPreviewImgUrl);
  }, [previewIdx, pages, sources, renderPageToDataUrl]);

  const selectedPages = useMemo(() => pages.filter((p) => p.selected), [pages]);

  const handleConvert = async () => {
    if (selectedPages.length === 0) return;
    cancelConvertRef.current = false;
    setIsConverting(true);
    setErrorMsg('');
    setLongImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return '';
    });

    const docCache = new Map<string, import('pdfjs-dist').PDFDocumentProxy>();
    const tasksToDestroy: { destroy: () => Promise<void> }[] = [];

    try {
      const pdfjs = await getPdfJs();
      const scale = dpi / 72;

      const getDoc = async (fileId: string) => {
        const cached = docCache.get(fileId);
        if (cached) return cached;
        const src = sources.find((s) => s.id === fileId);
        if (!src) return null;
        const task = pdfjs.getDocument({ data: src.bytes.slice(0) });
        tasksToDestroy.push(task);
        const doc = await task.promise;
        docCache.set(fileId, doc);
        return doc;
      };

      if (convertMode === 'long') {
        setStatusText('Rendering pages for combined image...');
        const renderedCanvases: HTMLCanvasElement[] = [];
        for (const p of selectedPages) {
          if (cancelConvertRef.current) break;
          const pdf = await getDoc(p.fileId);
          if (!pdf) continue;
          const page = await pdf.getPage(p.pageIndex + 1);
          const vp = page.getViewport({ scale, rotation: p.rotation });
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(vp.width));
          c.height = Math.max(1, Math.round(vp.height));
          const ctx = c.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, c.width, c.height);
            await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
          }
          renderedCanvases.push(c);
        }

        if (!cancelConvertRef.current && renderedCanvases.length > 0) {
          const totalW = Math.max(...renderedCanvases.map((c) => c.width));
          const totalH = renderedCanvases.reduce((acc, c) => acc + c.height, 0);
          const outCanvas = document.createElement('canvas');
          outCanvas.width = totalW;
          outCanvas.height = Math.min(32000, totalH);
          const outCtx = outCanvas.getContext('2d');
          if (outCtx) {
            outCtx.fillStyle = '#FFFFFF';
            outCtx.fillRect(0, 0, outCanvas.width, outCanvas.height);
            let y = 0;
            for (const c of renderedCanvases) {
              outCtx.drawImage(c, 0, y);
              y += c.height;
            }
          }
          const blob = await new Promise<Blob | null>((r) =>
            outCanvas.toBlob(r, format, format === 'image/png' ? undefined : quality / 100)
          );
          if (blob) setLongImageUrl(URL.createObjectURL(blob));
          setStatusText('Completed');
        } else {
          setStatusText('Cancelled');
        }
      } else {
        for (let idx = 0; idx < selectedPages.length; idx++) {
          if (cancelConvertRef.current) break;
          const p = selectedPages[idx];
          setStatusText(`Converting page ${idx + 1} of ${selectedPages.length}...`);
          const pdf = await getDoc(p.fileId);
          if (!pdf) continue;
          const page = await pdf.getPage(p.pageIndex + 1);
          const vp = page.getViewport({ scale, rotation: p.rotation });
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(vp.width));
          c.height = Math.max(1, Math.round(vp.height));
          const ctx = c.getContext('2d');
          if (ctx) {
            if (format === 'image/jpeg') {
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, c.width, c.height);
            }
            await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
          }
          const blob = await new Promise<Blob | null>((r) =>
            c.toBlob(r, format, format === 'image/png' ? undefined : quality / 100)
          );
          if (blob && !cancelConvertRef.current) {
            const url = URL.createObjectURL(blob);
            const currentExt = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';
            setPages((prev) =>
              prev.map((x) => {
                if (x.id !== p.id) return x;
                if (x.convertedUrl) URL.revokeObjectURL(x.convertedUrl);
                return { ...x, convertedUrl: url, convertedSize: blob.size, convertedExt: currentExt };
              })
            );
          }
        }
        setStatusText(cancelConvertRef.current ? 'Cancelled' : 'Completed');
      }
    } catch {
      setErrorMsg('Conversion failed. Try lowering DPI for very large documents.');
      setStatusText('');
    } finally {
      for (const t of tasksToDestroy) {
        await t.destroy().catch(() => {});
      }
      setIsConverting(false);
    }
  };

  const ext = format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png';

  const handleDownloadZip = async () => {
    const ready = pages.filter((p) => p.convertedUrl);
    if (ready.length === 0) return;
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const p of ready) {
      if (!p.convertedUrl) continue;
      const res = await fetch(p.convertedUrl);
      const blob = await res.blob();
      const base = p.fileName.replace(/\.pdf$/i, '');
      zip.file(`${base}-page-${String(p.pageIndex + 1).padStart(3, '0')}.${ext}`, blob);
    }
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dailytoolstation-pdf-images.zip';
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
        <div className="flex flex-wrap items-center gap-1.5">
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
          <button
            type="button"
            onClick={() => setPages((p) => p.map((x) => ({ ...x, selected: true })))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <CheckSquare className="h-3.5 w-3.5" />
            <span>All</span>
          </button>
          <button
            type="button"
            onClick={() => setPages((p) => p.map((x) => ({ ...x, selected: false })))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Square className="h-3.5 w-3.5" />
            <span>None</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setPages((p) => p.map((x, idx) => ({ ...x, selected: idx % 2 === 0 })))
            }
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Odd
          </button>
          <button
            type="button"
            onClick={() =>
              setPages((p) => p.map((x, idx) => ({ ...x, selected: idx % 2 === 1 })))
            }
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Even
          </button>
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
        >
          Clear All
        </button>
      </div>

      {/* Main Grid + Right Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px]">
        <div className="min-h-[400px] bg-[#F8FAFF] p-4 sm:p-6 dark:bg-slate-900">
          {statusText && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB]">
              {isConverting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{statusText}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {pages.map((p, idx) => (
              <div
                key={p.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border-2 bg-white p-2.5 shadow-xs transition ${
                  p.selected ? 'border-[#2563EB]' : 'border-slate-200 opacity-75'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-bold text-[#0F172A]">
                    <input
                      type="checkbox"
                      checked={p.selected}
                      onChange={() =>
                        setPages((prev) =>
                          prev.map((x) => (x.id === p.id ? { ...x, selected: !x.selected } : x))
                        )
                      }
                    />
                    <span>Page {p.pageIndex + 1}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setPages((prev) =>
                        prev.map((x) =>
                          x.id === p.id ? { ...x, rotation: (x.rotation + 90) % 360 } : x
                        )
                      )
                    }
                    className="rounded p-1 text-slate-500 hover:bg-slate-100"
                    title="Rotate"
                  >
                    <RotateCw className="h-3 w-3" />
                  </button>
                </div>

                <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                  {p.thumbUrl ? (
                    <img
                      src={p.thumbUrl}
                      alt={`${p.fileName} page ${p.pageIndex + 1}`}
                      style={{ transform: `rotate(${p.rotation}deg)` }}
                      className="h-full w-full object-contain transition-transform"
                    />
                  ) : (
                    <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewIdx(idx)}
                    className="absolute right-1.5 top-1.5 hidden rounded-lg bg-slate-900/75 p-1.5 text-white group-hover:block"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between gap-1 text-[10px] text-muted">
                  <span className="truncate">{p.fileName}</span>
                  {p.convertedUrl && (
                    <a
                      href={p.convertedUrl}
                      download={`${p.fileName.replace(/\.pdf$/i, '')}-p${p.pageIndex + 1}.${ext}`}
                      className="inline-flex items-center gap-0.5 font-bold text-emerald-700 hover:underline"
                    >
                      <Download className="h-3 w-3" />
                      {p.convertedSize ? formatBytes(p.convertedSize) : 'Save'}
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Settings Panel */}
        <div className="flex flex-col justify-between border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Export Settings
            </h3>

            <div>
              <label className="text-[11px] font-semibold text-muted">Output Format</label>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {(['image/jpeg', 'image/png', 'image/webp'] as OutputFormat[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFormat(f)}
                    className={`rounded-lg border py-1.5 text-xs font-bold uppercase ${
                      format === f
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {f.split('/')[1].replace('jpeg', 'jpg')}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-muted">Resolution (DPI)</label>
              <div className="mt-1 grid grid-cols-5 gap-1">
                {[72, 96, 150, 200, 300].map((d) => (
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

            {format !== 'image/png' && (
              <div>
                <div className="flex justify-between text-xs font-semibold">
                  <span>Quality</span>
                  <span>{quality}%</span>
                </div>
                <input
                  type="range"
                  min={30}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-[#2563EB]"
                />
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold text-muted">Conversion Mode</label>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setConvertMode('individual')}
                  className={`rounded-lg border py-1.5 text-xs font-semibold ${
                    convertMode === 'individual'
                      ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  Individual
                </button>
                <button
                  type="button"
                  onClick={() => setConvertMode('long')}
                  className={`rounded-lg border py-1.5 text-xs font-semibold ${
                    convertMode === 'long'
                      ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  Long Image
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4">
            <p className="text-xs font-semibold text-muted">
              Selected: {selectedPages.length} of {pages.length} pages
            </p>
            <button
              type="button"
              onClick={handleConvert}
              disabled={isConverting || selectedPages.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] py-3 text-xs font-bold text-white shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {isConverting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              <span>{isConverting ? 'Converting...' : 'Convert to Images'}</span>
            </button>

            {isConverting && (
              <button
                type="button"
                onClick={() => {
                  cancelConvertRef.current = true;
                }}
                className="w-full rounded-full border border-red-200 bg-red-50 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
              >
                Cancel Conversion
              </button>
            )}

            {pages.filter((p) => p.convertedUrl).length === 1 && (() => {
              const readyPage = pages.find((p) => p.convertedUrl)!;
              return (
                <a
                  href={readyPage.convertedUrl}
                  download={`${readyPage.fileName.replace(/\.pdf$/i, '')}-p${readyPage.pageIndex + 1}.${readyPage.convertedExt || ext}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <Download className="h-4 w-4" />
                  <span>
                    Download Image{readyPage.convertedSize ? ` (${formatBytes(readyPage.convertedSize)})` : ''}
                  </span>
                </a>
              );
            })()}

            {longImageUrl && (
              <a
                href={longImageUrl}
                download={`combined-pages.${ext}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                <span>Download Long Image</span>
              </a>
            )}

            {pages.filter((p) => p.convertedUrl).length > 1 && (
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
      {previewIdx !== null && pages[previewIdx] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <span className="text-sm font-bold text-[#0F172A]">
                {pages[previewIdx].fileName} &mdash; Page {pages[previewIdx].pageIndex + 1}
              </span>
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
                  onClick={() => setPreviewIdx(null)}
                  className="rounded-lg border p-1.5"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-100 p-6">
              {previewImgUrl ? (
                <img
                  src={previewImgUrl}
                  alt="PDF Page Preview"
                  style={{
                    transform: `scale(${previewZoom}) rotate(${pages[previewIdx].rotation}deg)`,
                  }}
                  className="max-h-[65vh] rounded shadow-lg"
                />
              ) : (
                <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
              )}
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2.5">
              <button
                type="button"
                disabled={previewIdx <= 0}
                onClick={() => setPreviewIdx((i) => (i !== null && i > 0 ? i - 1 : i))}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <button
                type="button"
                disabled={previewIdx >= pages.length - 1}
                onClick={() =>
                  setPreviewIdx((i) => (i !== null && i < pages.length - 1 ? i + 1 : i))
                }
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
