'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PDFDocument, degrees, rgb, StandardFonts } from 'pdf-lib';
import {
  Plus,
  Undo2,
  Redo2,
  RotateCw,
  Trash2,
  Copy,
  CheckSquare,
  Square,
  FileText,
  LayoutGrid,
  Eye,
  Download,
  Loader2,
  GripVertical,
  X,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  FilePlus,
  AlertCircle,
} from 'lucide-react';

export interface PdfFileRecord {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
  bytes: ArrayBuffer;
  firstPageThumb?: string;
}

export interface PdfPageRecord {
  id: string;
  fileId: string;
  fileName: string;
  /** 0-based index in source PDF, or -1 for blank page */
  pageIndex: number;
  rotation: number; // 0, 90, 180, 270
  selected: boolean;
  isBlank?: boolean;
  thumbUrl?: string;
}

type MergeMode = 'standard' | 'selected' | 'interleave' | 'reverse';
type ViewMode = 'pages' | 'files';

interface Props {
  initialFiles: File[];
  onResetAll: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MergePdfStudio({ initialFiles, onResetAll }: Props) {
  const [files, setFiles] = useState<PdfFileRecord[]>([]);
  const [pages, setPages] = useState<PdfPageRecord[]>([]);
  const [history, setHistory] = useState<PdfPageRecord[][]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);

  const [viewMode, setViewMode] = useState<ViewMode>('pages');
  const [mergeMode, setMergeMode] = useState<MergeMode>('standard');
  const [outputName, setOutputName] = useState<string>('merged-document');
  const [addPageNumbers, setAddPageNumbers] = useState<boolean>(false);
  const [pageNumStart, setPageNumStart] = useState<number>(1);
  const [metaTitle, setMetaTitle] = useState<string>('');
  const [metaAuthor, setMetaAuthor] = useState<string>('');

  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [statusText, setStatusText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [mergedUrl, setMergedUrl] = useState<string>('');
  const [mergedSize, setMergedSize] = useState<number | null>(null);

  const [previewPageIdx, setPreviewPageIdx] = useState<number | null>(null);
  const [previewImgUrl, setPreviewImgUrl] = useState<string>('');
  const [previewZoom, setPreviewZoom] = useState<number>(1);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const addMoreRef = useRef<HTMLInputElement>(null);
  const loadedKeysRef = useRef<Set<string>>(new Set());
  const thumbCacheRef = useRef<Map<string, string>>(new Map());
  const pdfjsRef = useRef<typeof import('pdfjs-dist') | null>(null);

  const commitPages = useCallback(
    (nextPages: PdfPageRecord[]) => {
      setPages(nextPages);
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1);
        const updated = [...sliced, nextPages].slice(-25);
        setHistoryIdx(updated.length - 1);
        return updated;
      });
      setMergedUrl('');
    },
    [historyIdx]
  );

  const handleUndo = useCallback(() => {
    if (historyIdx <= 0) return;
    const idx = historyIdx - 1;
    setHistoryIdx(idx);
    setPages(history[idx]);
    setMergedUrl('');
  }, [history, historyIdx]);

  const handleRedo = useCallback(() => {
    if (historyIdx >= history.length - 1) return;
    const idx = historyIdx + 1;
    setHistoryIdx(idx);
    setPages(history[idx]);
    setMergedUrl('');
  }, [history, historyIdx]);

  // Lazy-load pdfjs-dist and configure worker
  const getPdfJs = useCallback(async () => {
    if (pdfjsRef.current) return pdfjsRef.current;
    const pdfjs = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
    pdfjsRef.current = pdfjs;
    return pdfjs;
  }, []);

  const renderThumb = useCallback(
    async (bytes: ArrayBuffer, pageIndex: number, cacheKey: string, scale = 0.45): Promise<string> => {
      const cached = thumbCacheRef.current.get(cacheKey);
      if (cached) return cached;
      try {
        const pdfjs = await getPdfJs();
        const loadingTask = pdfjs.getDocument({ data: bytes.slice(0) });
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(pageIndex + 1);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
        }
        const url = canvas.toDataURL('image/jpeg', 0.75);
        thumbCacheRef.current.set(cacheKey, url);
        await loadingTask.destroy();
        return url;
      } catch {
        return '';
      }
    },
    [getPdfJs]
  );

  const loadPdfFiles = useCallback(
    async (fileList: File[]) => {
      setErrorMsg('');
      const newFileRecords: PdfFileRecord[] = [];
      const newPageRecords: PdfPageRecord[] = [];

      for (const file of fileList) {
        if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) continue;
        const fileId = `${file.name}-${file.size}-${file.lastModified}`;
        if (loadedKeysRef.current.has(fileId)) continue;
        loadedKeysRef.current.add(fileId);

        try {
          setStatusText(`Loading ${file.name}...`);
          const bytes = await file.arrayBuffer();
          const pdfDoc = await PDFDocument.load(bytes);
          const pageCount = pdfDoc.getPageCount();
          const firstThumb = await renderThumb(bytes, 0, `${fileId}-0`);

          newFileRecords.push({
            id: fileId,
            file,
            name: file.name,
            size: file.size,
            pageCount,
            bytes,
            firstPageThumb: firstThumb,
          });

          for (let i = 0; i < pageCount; i++) {
            const pKey = `${fileId}-${i}`;
            newPageRecords.push({
              id: `${pKey}-${Math.random().toString(36).slice(2, 6)}`,
              fileId,
              fileName: file.name,
              pageIndex: i,
              rotation: 0,
              selected: true,
              thumbUrl: i === 0 ? firstThumb : thumbCacheRef.current.get(pKey),
            });
          }
        } catch {
          loadedKeysRef.current.delete(fileId);
          setErrorMsg(
            `Could not open "${file.name}". It may be corrupted or password-protected.`
          );
        }
      }

      setStatusText('');
      if (newFileRecords.length > 0) {
        setFiles((prev) => [...prev, ...newFileRecords]);
        setPages((prev) => {
          const next = [...prev, ...newPageRecords];
          setHistory((h) => {
            const updated = [...h, next].slice(-25);
            setHistoryIdx(updated.length - 1);
            return updated;
          });
          return next;
        });

        // Lazy-render remaining page thumbnails in background
        for (const rec of newFileRecords) {
          for (let i = 1; i < rec.pageCount; i++) {
            const pKey = `${rec.id}-${i}`;
            renderThumb(rec.bytes, i, pKey).then((url) => {
              if (!url) return;
              setPages((prev) =>
                prev.map((p) =>
                  p.fileId === rec.id && p.pageIndex === i && !p.thumbUrl
                    ? { ...p, thumbUrl: url }
                    : p
                )
              );
            });
          }
        }
      }
    },
    [renderThumb]
  );

  useEffect(() => {
    if (initialFiles.length > 0) {
      loadPdfFiles(initialFiles);
    }
    return () => {
      setMergedUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return '';
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Compute effective output page sequence based on mergeMode
  const outputPages = useMemo(() => {
    if (mergeMode === 'selected') {
      return pages.filter((p) => p.selected);
    }
    if (mergeMode === 'reverse') {
      return [...pages].reverse();
    }
    if (mergeMode === 'interleave') {
      const byFile = new Map<string, PdfPageRecord[]>();
      pages.forEach((p) => {
        const list = byFile.get(p.fileId) ?? [];
        list.push(p);
        byFile.set(p.fileId, list);
      });
      const groups = Array.from(byFile.values());
      const maxLen = Math.max(0, ...groups.map((g) => g.length));
      const interleaved: PdfPageRecord[] = [];
      for (let i = 0; i < maxLen; i++) {
        for (const g of groups) {
          if (g[i]) interleaved.push(g[i]);
        }
      }
      return interleaved;
    }
    return pages;
  }, [pages, mergeMode]);

  const selectedCount = useMemo(() => pages.filter((p) => p.selected).length, [pages]);

  // Open high-res preview modal
  useEffect(() => {
    if (previewPageIdx === null) return;
    const p = pages[previewPageIdx];
    if (!p || p.isBlank) {
      setPreviewImgUrl('');
      return;
    }
    const f = files.find((x) => x.id === p.fileId);
    if (!f) return;
    renderThumb(f.bytes, p.pageIndex, `${f.id}-${p.pageIndex}-hi`, 1.4).then((url) => {
      setPreviewImgUrl(url);
    });
  }, [previewPageIdx, pages, files, renderThumb]);

  const handleMergeExport = async () => {
    if (outputPages.length === 0) {
      setErrorMsg('No pages selected to merge.');
      return;
    }
    setIsMerging(true);
    setErrorMsg('');
    setStatusText('Merging selected pages...');

    try {
      const mergedPdf = await PDFDocument.create();
      if (metaTitle.trim()) mergedPdf.setTitle(metaTitle.trim());
      if (metaAuthor.trim()) mergedPdf.setAuthor(metaAuthor.trim());

      const loadedDocs = new Map<string, PDFDocument>();
      for (const f of files) {
        loadedDocs.set(f.id, await PDFDocument.load(f.bytes));
      }

      const font = addPageNumbers ? await mergedPdf.embedFont(StandardFonts.Helvetica) : null;

      for (let idx = 0; idx < outputPages.length; idx++) {
        const p = outputPages[idx];
        let addedPage;
        if (p.isBlank) {
          addedPage = mergedPdf.addPage([595, 842]);
        } else {
          const srcDoc = loadedDocs.get(p.fileId);
          if (!srcDoc) continue;
          const [copied] = await mergedPdf.copyPages(srcDoc, [p.pageIndex]);
          if (p.rotation !== 0) {
            const currentRot = copied.getRotation().angle;
            copied.setRotation(degrees((currentRot + p.rotation) % 360));
          }
          addedPage = mergedPdf.addPage(copied);
        }

        if (addPageNumbers && font && addedPage) {
          const { width } = addedPage.getSize();
          const label = `${pageNumStart + idx}`;
          addedPage.drawText(label, {
            x: width / 2 - label.length * 3,
            y: 22,
            size: 11,
            font,
            color: rgb(0.25, 0.25, 0.25),
          });
        }
      }

      const bytes = await mergedPdf.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      setMergedSize(blob.size);
      setMergedUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
      setStatusText('Completed');
    } catch {
      setErrorMsg('Failed to merge PDFs. Please verify the source documents.');
      setStatusText('');
    } finally {
      setIsMerging(false);
    }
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
              if (e.target.files) loadPdfFiles(Array.from(e.target.files));
              e.target.value = '';
            }}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIdx <= 0}
            title="Undo"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIdx >= history.length - 1}
            title="Redo"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => commitPages(pages.map((p) => ({ ...p, selected: true })))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <CheckSquare className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">All</span>
          </button>
          <button
            type="button"
            onClick={() => commitPages(pages.map((p) => ({ ...p, selected: false })))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Square className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">None</span>
          </button>

          <button
            type="button"
            onClick={() =>
              commitPages(
                pages.map((p) =>
                  p.selected ? { ...p, rotation: (p.rotation + 90) % 360 } : p
                )
              )
            }
            disabled={selectedCount === 0}
            title="Rotate Selected"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            <RotateCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              const dupes: PdfPageRecord[] = [];
              pages.forEach((p) => {
                dupes.push(p);
                if (p.selected) {
                  dupes.push({ ...p, id: `${p.id}-dup-${Math.random().toString(36).slice(2, 5)}` });
                }
              });
              commitPages(dupes);
            }}
            disabled={selectedCount === 0}
            title="Duplicate Selected"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => commitPages(pages.filter((p) => !p.selected))}
            disabled={selectedCount === 0}
            title="Delete Selected"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              commitPages([
                ...pages,
                {
                  id: `blank-${Date.now()}`,
                  fileId: 'blank',
                  fileName: 'Blank Page',
                  pageIndex: -1,
                  rotation: 0,
                  selected: true,
                  isBlank: true,
                },
              ])
            }
            title="Insert Blank Page"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <FilePlus className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Blank Page</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('pages')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                viewMode === 'pages' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Page View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('files')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                viewMode === 'files' ? 'bg-[#2563EB] text-white' : 'text-slate-600'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>File View</span>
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
      </div>

      {/* Main Workspace + Right Settings Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px]">
        {/* Central Workspace */}
        <div className="min-h-[420px] bg-[#F8FAFF] p-4 sm:p-6 dark:bg-slate-900">
          {statusText && (
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB]">
              {isMerging && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{statusText}</span>
            </div>
          )}

          {viewMode === 'files' ? (
            <div className="space-y-3">
              {files.map((f, idx) => (
                <div
                  key={f.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-950"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                      {f.firstPageThumb ? (
                        <img src={f.firstPageThumb} alt={f.name} className="h-full w-full object-cover" />
                      ) : (
                        <FileText className="m-auto h-full w-6 text-slate-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A] dark:text-white">{f.name}</p>
                      <p className="text-xs text-muted">
                        {f.pageCount} {f.pageCount === 1 ? 'page' : 'pages'} &bull; {formatBytes(f.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const firstIdx = pages.findIndex((p) => p.fileId === f.id);
                        if (firstIdx >= 0) setPreviewPageIdx(firstIdx);
                      }}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        loadedKeysRef.current.delete(f.id);
                        setFiles((prev) => prev.filter((_, i) => i !== idx));
                        commitPages(pages.filter((p) => p.fileId !== f.id));
                      }}
                      className="rounded-lg border border-slate-200 p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {pages.map((p, idx) => (
                <div
                  key={p.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx === null || dragIdx === idx) return;
                    const next = [...pages];
                    const [moved] = next.splice(dragIdx, 1);
                    next.splice(idx, 0, moved);
                    setDragIdx(null);
                    commitPages(next);
                  }}
                  className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 bg-white p-2.5 shadow-xs transition ${
                    p.selected ? 'border-[#2563EB]' : 'border-slate-200 opacity-75'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-bold text-[#0F172A]">
                      <input
                        type="checkbox"
                        checked={p.selected}
                        onChange={() =>
                          commitPages(
                            pages.map((x) => (x.id === p.id ? { ...x, selected: !x.selected } : x))
                          )
                        }
                      />
                      <span>Page {idx + 1}</span>
                    </label>
                    <GripVertical className="h-3.5 w-3.5 cursor-grab text-slate-400" />
                  </div>

                  <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                    {p.isBlank ? (
                      <span className="text-xs font-semibold text-slate-400">Blank Page</span>
                    ) : p.thumbUrl ? (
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
                      onClick={() => setPreviewPageIdx(idx)}
                      className="absolute right-1.5 top-1.5 hidden rounded-lg bg-slate-900/75 p-1.5 text-white group-hover:block"
                      title="Preview page"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-1 text-[10px] text-muted">
                    <span className="truncate">{p.fileName}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          commitPages(
                            pages.map((x) =>
                              x.id === p.id ? { ...x, rotation: (x.rotation + 90) % 360 } : x
                            )
                          )
                        }
                        title="Rotate"
                        className="rounded p-1 hover:bg-slate-100"
                      >
                        <RotateCw className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => commitPages(pages.filter((x) => x.id !== p.id))}
                        title="Delete"
                        className="rounded p-1 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Export & Settings Panel */}
        <div className="flex flex-col justify-between border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Merge Settings
            </h3>

            <div>
              <label className="text-[11px] font-semibold text-muted">Merge Mode</label>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'standard', label: 'Standard' },
                    { id: 'selected', label: 'Selected Only' },
                    { id: 'interleave', label: 'Interleave' },
                    { id: 'reverse', label: 'Reverse' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMergeMode(m.id)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold ${
                      mergeMode === m.id
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-muted">Output Filename</label>
              <input
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
              />
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={addPageNumbers}
                  onChange={(e) => setAddPageNumbers(e.target.checked)}
                />
                <span>Add Page Numbers</span>
              </label>
              {addPageNumbers && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-muted">Start at:</span>
                  <input
                    type="number"
                    min={1}
                    value={pageNumStart}
                    onChange={(e) => setPageNumStart(Math.max(1, Number(e.target.value) || 1))}
                    className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2 border-t border-slate-100 pt-3">
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="Document Title (optional)"
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                value={metaAuthor}
                onChange={(e) => setMetaAuthor(e.target.value)}
                placeholder="Author (optional)"
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-slate-200 pt-4">
            <div className="flex justify-between text-xs">
              <span className="text-muted">Files: {files.length}</span>
              <span className="font-bold text-[#0F172A]">Output Pages: {outputPages.length}</span>
            </div>

            <button
              type="button"
              onClick={handleMergeExport}
              disabled={isMerging || outputPages.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] py-3 text-xs font-bold text-white shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {isMerging ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              <span>{isMerging ? 'Merging...' : 'Merge PDF'}</span>
            </button>

            {mergedUrl && (
              <a
                href={mergedUrl}
                download={`${outputName || 'merged-document'}.pdf`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                <span>
                  Download Merged PDF{mergedSize ? ` (${formatBytes(mergedSize)})` : ''}
                </span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* PDF Preview Modal */}
      {previewPageIdx !== null && pages[previewPageIdx] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <span className="text-sm font-bold text-[#0F172A]">
                {pages[previewPageIdx].fileName} &mdash; Page {previewPageIdx + 1} of {pages.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.max(0.5, +(z - 0.2).toFixed(2)))}
                  className="rounded-lg border p-1.5 hover:bg-slate-100"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.min(2.5, +(z + 0.2).toFixed(2)))}
                  className="rounded-lg border p-1.5 hover:bg-slate-100"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPageIdx(null)}
                  className="rounded-lg border p-1.5 hover:bg-slate-100"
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
                    transform: `scale(${previewZoom}) rotate(${pages[previewPageIdx].rotation}deg)`,
                  }}
                  className="max-h-[65vh] rounded shadow-lg transition-transform"
                />
              ) : (
                <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
              )}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2.5">
              <button
                type="button"
                disabled={previewPageIdx <= 0}
                onClick={() => setPreviewPageIdx((i) => (i !== null && i > 0 ? i - 1 : i))}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <button
                type="button"
                disabled={previewPageIdx >= pages.length - 1}
                onClick={() =>
                  setPreviewPageIdx((i) => (i !== null && i < pages.length - 1 ? i + 1 : i))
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
