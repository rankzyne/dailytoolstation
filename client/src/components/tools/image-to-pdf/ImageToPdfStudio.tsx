'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  Plus,
  Undo2,
  Redo2,
  RotateCw,
  Trash2,
  Copy,
  ArrowUpDown,
  Download,
  Loader2,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Archive,
} from 'lucide-react';

type PaperSize = 'a4' | 'letter' | 'a3' | 'a5' | 'original';
type Orientation = 'portrait' | 'landscape' | 'auto';
type PlacementMode = 'fit' | 'fill' | 'stretch';

interface ImgPdfItem {
  id: string;
  file: File;
  name: string;
  url: string;
  origW: number;
  origH: number;
  rotation: number; // 0, 90, 180, 270
}

interface Props {
  initialFiles: File[];
  onResetAll: () => void;
}

const PAPER_PTS: Record<Exclude<PaperSize, 'original'>, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  a3: [841.89, 1190.55],
  a5: [419.53, 595.28],
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ImageToPdfStudio({ initialFiles, onResetAll }: Props) {
  const [items, setItems] = useState<ImgPdfItem[]>([]);
  const [history, setHistory] = useState<ImgPdfItem[][]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [activeIdx, setActiveIdx] = useState<number>(0);

  const [paperSize, setPaperSize] = useState<PaperSize>('a4');
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [marginPt, setMarginPt] = useState<number>(18);
  const [placement, setPlacement] = useState<PlacementMode>('fit');
  const [addPageNumbers, setAddPageNumbers] = useState<boolean>(false);
  const [outputName, setOutputName] = useState<string>('images-to-pdf');

  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [pdfUrl, setPdfUrl] = useState<string>('');
  const [pdfSize, setPdfSize] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const addMoreRef = useRef<HTMLInputElement>(null);
  const loadedKeysRef = useRef<Set<string>>(new Set());

  const commitItems = useCallback(
    (next: ImgPdfItem[]) => {
      setItems(next);
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1);
        const updated = [...sliced, next].slice(-25);
        setHistoryIdx(updated.length - 1);
        return updated;
      });
      setPdfUrl('');
    },
    [historyIdx]
  );

  const handleUndo = () => {
    if (historyIdx <= 0) return;
    const idx = historyIdx - 1;
    setHistoryIdx(idx);
    setItems(history[idx]);
    setPdfUrl('');
  };

  const handleRedo = () => {
    if (historyIdx >= history.length - 1) return;
    const idx = historyIdx + 1;
    setHistoryIdx(idx);
    setItems(history[idx]);
    setPdfUrl('');
  };

  const loadFiles = useCallback((fileList: File[]) => {
    setErrorMsg('');
    fileList.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const key = `${file.name}-${file.size}-${file.lastModified}`;
      if (loadedKeysRef.current.has(key)) return;
      loadedKeysRef.current.add(key);

      const url = URL.createObjectURL(file);
      const img = new window.Image();
      img.onload = () => {
        const rec: ImgPdfItem = {
          id: `${key}-${Math.random().toString(36).slice(2, 6)}`,
          file,
          name: file.name,
          url,
          origW: img.naturalWidth,
          origH: img.naturalHeight,
          rotation: 0,
        };
        setItems((prev) => {
          const next = [...prev, rec];
          setHistory((h) => {
            const updated = [...h, next].slice(-25);
            setHistoryIdx(updated.length - 1);
            return updated;
          });
          return next;
        });
      };
      img.onerror = () => {
        loadedKeysRef.current.delete(key);
        URL.revokeObjectURL(url);
        setErrorMsg(`Could not decode "${file.name}".`);
      };
      img.src = url;
    });
  }, []);

  useEffect(() => {
    if (initialFiles.length > 0) loadFiles(initialFiles);
    return () => {
      setItems((prev) => {
        prev.forEach((it) => URL.revokeObjectURL(it.url));
        return [];
      });
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return '';
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeItem = items[activeIdx] ?? items[0] ?? null;

  const activePageRatio = useMemo(() => {
    if (!activeItem) return 595 / 842;
    if (paperSize === 'original') {
      const rot90 = activeItem.rotation % 180 !== 0;
      const w = rot90 ? activeItem.origH : activeItem.origW;
      const h = rot90 ? activeItem.origW : activeItem.origH;
      return w / h;
    }
    const [bw, bh] = PAPER_PTS[paperSize];
    const isLand =
      orientation === 'landscape' ||
      (orientation === 'auto' && activeItem.origW > activeItem.origH);
    return isLand ? bh / bw : bw / bh;
  }, [activeItem, paperSize, orientation]);

  const renderRotatedImageBytes = async (
    item: ImgPdfItem
  ): Promise<{ bytes: ArrayBuffer; isPng: boolean }> => {
    if (
      item.rotation === 0 &&
      (item.file.type === 'image/png' || item.file.type === 'image/jpeg')
    ) {
      return {
        bytes: await item.file.arrayBuffer(),
        isPng: item.file.type === 'image/png',
      };
    }
    const bitmap = await createImageBitmap(item.file);
    const rot90 = item.rotation % 180 !== 0;
    const canvas = document.createElement('canvas');
    canvas.width = rot90 ? bitmap.height : bitmap.width;
    canvas.height = rot90 ? bitmap.width : bitmap.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((item.rotation * Math.PI) / 180);
      ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
    }
    bitmap.close();
    const isPng = item.file.type === 'image/png';
    const blob = await new Promise<Blob | null>((r) =>
      canvas.toBlob(r, isPng ? 'image/png' : 'image/jpeg', 0.92)
    );
    if (!blob) throw new Error('Image encoding failed');
    return { bytes: await blob.arrayBuffer(), isPng };
  };

  const handleConvertCombined = async () => {
    if (items.length === 0) return;
    setIsConverting(true);
    setErrorMsg('');
    try {
      const pdfDoc = await PDFDocument.create();
      const font = addPageNumbers ? await pdfDoc.embedFont(StandardFonts.Helvetica) : null;

      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const { bytes, isPng } = await renderRotatedImageBytes(item);
        const embedded = isPng ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);

        let pageW = embedded.width;
        let pageH = embedded.height;
        if (paperSize !== 'original') {
          const [bw, bh] = PAPER_PTS[paperSize];
          const isLand =
            orientation === 'landscape' ||
            (orientation === 'auto' && embedded.width > embedded.height);
          pageW = isLand ? bh : bw;
          pageH = isLand ? bw : bh;
        }

        const page = pdfDoc.addPage([pageW, pageH]);
        const availW = Math.max(10, pageW - marginPt * 2);
        const availH = Math.max(10, pageH - marginPt * 2);

        let drawW = availW;
        let drawH = availH;
        if (placement === 'fit') {
          const ratio = Math.min(availW / embedded.width, availH / embedded.height);
          drawW = embedded.width * ratio;
          drawH = embedded.height * ratio;
        } else if (placement === 'fill') {
          const ratio = Math.max(availW / embedded.width, availH / embedded.height);
          drawW = embedded.width * ratio;
          drawH = embedded.height * ratio;
        }

        page.drawImage(embedded, {
          x: (pageW - drawW) / 2,
          y: (pageH - drawH) / 2,
          width: drawW,
          height: drawH,
        });

        if (addPageNumbers && font) {
          const label = `${i + 1}`;
          page.drawText(label, {
            x: pageW / 2 - label.length * 3,
            y: 12,
            size: 10,
            font,
            color: rgb(0.3, 0.3, 0.3),
          });
        }
      }

      const outBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      setPdfSize(blob.size);
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
    } catch {
      setErrorMsg('Failed to convert images to PDF. Please check the uploaded files.');
    } finally {
      setIsConverting(false);
    }
  };

  const handleSeparateZip = async () => {
    if (items.length === 0) return;
    setIsConverting(true);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const pdfDoc = await PDFDocument.create();
        const { bytes, isPng } = await renderRotatedImageBytes(item);
        const embedded = isPng ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);
        const page = pdfDoc.addPage([embedded.width, embedded.height]);
        page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
        const outBytes = await pdfDoc.save();
        zip.file(`${item.name.replace(/\.[^.]+$/, '')}.pdf`, outBytes);
      }
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'dailytoolstation-separate-pdfs.zip';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsConverting(false);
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
            <span>Add Images</span>
          </button>
          <input
            ref={addMoreRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files) loadFiles(Array.from(e.target.files));
              e.target.value = '';
            }}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIdx <= 0}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
            title="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={historyIdx >= history.length - 1}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
            title="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </button>

          {activeItem && (
            <>
              <button
                type="button"
                onClick={() =>
                  commitItems(
                    items.map((it, idx) =>
                      idx === activeIdx ? { ...it, rotation: (it.rotation + 90) % 360 } : it
                    )
                  )
                }
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                title="Rotate Current"
              >
                <RotateCw className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const copy: ImgPdfItem = {
                    ...activeItem,
                    id: `${activeItem.id}-copy-${Date.now()}`,
                  };
                  const next = [...items];
                  next.splice(activeIdx + 1, 0, copy);
                  commitItems(next);
                }}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                title="Duplicate Current"
              >
                <Copy className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => commitItems([...items].reverse())}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
                title="Reverse Order"
              >
                <ArrowUpDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = items.filter((_, idx) => idx !== activeIdx);
                  setActiveIdx(Math.max(0, activeIdx - 1));
                  commitItems(next);
                }}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                title="Delete Current"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onResetAll}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
        >
          Clear All
        </button>
      </div>

      {/* Main Page Preview + Right Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px]">
        <div className="relative flex min-h-[400px] flex-col items-center justify-center bg-[#F1F5F9] p-6 dark:bg-slate-900">
          {activeItem && (
            <>
              <div
                className="relative flex items-center justify-center overflow-hidden bg-white shadow-xl transition-all"
                style={{
                  aspectRatio: `${activePageRatio}`,
                  height: '360px',
                  maxWidth: '100%',
                  padding: `${Math.round(marginPt * 0.45)}px`,
                }}
              >
                <img
                  src={activeItem.url}
                  alt={activeItem.name}
                  style={{ transform: `rotate(${activeItem.rotation}deg)` }}
                  className={`h-full w-full ${
                    placement === 'fill'
                      ? 'object-cover'
                      : placement === 'stretch'
                        ? 'object-fill'
                        : 'object-contain'
                  }`}
                />
              </div>

              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  disabled={activeIdx <= 0}
                  onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-bold text-[#0F172A] dark:text-white">
                  Page {activeIdx + 1} of {items.length}
                </span>
                <button
                  type="button"
                  disabled={activeIdx >= items.length - 1}
                  onClick={() => setActiveIdx((i) => Math.min(items.length - 1, i + 1))}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Right Settings Panel */}
        <div className="flex flex-col justify-between border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-950">
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              PDF Page Settings
            </h3>

            <div>
              <label className="text-[11px] font-semibold text-muted">Paper Size</label>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {(['a4', 'letter', 'original', 'a3', 'a5'] as PaperSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setPaperSize(sz)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold uppercase ${
                      paperSize === sz
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {paperSize !== 'original' && (
              <div>
                <label className="text-[11px] font-semibold text-muted">Orientation</label>
                <div className="mt-1 grid grid-cols-3 gap-1.5">
                  {(['portrait', 'landscape', 'auto'] as Orientation[]).map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => setOrientation(o)}
                      className={`rounded-lg border py-1.5 text-xs font-semibold capitalize ${
                        orientation === o
                          ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="text-[11px] font-semibold text-muted">Margins</label>
              <div className="mt-1 grid grid-cols-4 gap-1">
                {[
                  { label: 'None', v: 0 },
                  { label: 'Small', v: 18 },
                  { label: 'Med', v: 36 },
                  { label: 'Large', v: 54 },
                ].map((m) => (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => setMarginPt(m.v)}
                    className={`rounded-lg border py-1 text-xs font-semibold ${
                      marginPt === m.v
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
              <label className="text-[11px] font-semibold text-muted">Image Placement</label>
              <div className="mt-1 grid grid-cols-3 gap-1.5">
                {(['fit', 'fill', 'stretch'] as PlacementMode[]).map((pl) => (
                  <button
                    key={pl}
                    type="button"
                    onClick={() => setPlacement(pl)}
                    className={`rounded-lg border py-1.5 text-xs font-semibold capitalize ${
                      placement === pl
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {pl}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={addPageNumbers}
                onChange={(e) => setAddPageNumbers(e.target.checked)}
              />
              <span>Add Page Numbers</span>
            </label>

            <div>
              <label className="text-[11px] font-semibold text-muted">Output Filename</label>
              <input
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold"
              />
            </div>
          </div>

          <div className="mt-6 space-y-2.5 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={handleConvertCombined}
              disabled={isConverting || items.length === 0}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] py-3 text-xs font-bold text-white shadow-md hover:shadow-lg disabled:opacity-50"
            >
              {isConverting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              <span>{isConverting ? 'Converting...' : 'Convert to PDF'}</span>
            </button>

            {pdfUrl && (
              <a
                href={pdfUrl}
                download={`${outputName || 'images-to-pdf'}.pdf`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                <span>Download PDF{pdfSize ? ` (${formatBytes(pdfSize)})` : ''}</span>
              </a>
            )}

            {items.length > 1 && (
              <button
                type="button"
                onClick={handleSeparateZip}
                disabled={isConverting}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0F172A] py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>Separate PDFs (ZIP)</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Filmstrip */}
      <div className="flex items-center gap-2.5 overflow-x-auto border-t border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        {items.map((it, idx) => (
          <div
            key={it.id}
            draggable
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => {
              if (dragIdx === null || dragIdx === idx) return;
              const next = [...items];
              const [moved] = next.splice(dragIdx, 1);
              next.splice(idx, 0, moved);
              setDragIdx(null);
              setActiveIdx(idx);
              commitItems(next);
            }}
            onClick={() => setActiveIdx(idx)}
            className={`group relative flex h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 ${
              idx === activeIdx ? 'border-[#2563EB]' : 'border-slate-200'
            }`}
          >
            <img
              src={it.url}
              alt={it.name}
              style={{ transform: `rotate(${it.rotation}deg)` }}
              className="h-full w-full object-cover"
            />
            <span className="absolute bottom-0.5 left-0.5 rounded bg-slate-900/75 px-1 text-[10px] font-bold text-white">
              {idx + 1}
            </span>
            <GripVertical className="absolute right-0.5 top-0.5 h-3.5 w-3.5 text-white drop-shadow" />
          </div>
        ))}
      </div>
    </div>
  );
}
