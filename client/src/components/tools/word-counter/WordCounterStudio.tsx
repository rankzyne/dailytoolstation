'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  FilePlus,
  FolderOpen,
  Undo2,
  Redo2,
  Search,
  Maximize2,
  Minimize2,
  Download,
  Trash2,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Copy,
  Volume2,
  Square,
  Mic,
  MicOff,
  Target,
  Printer,
} from 'lucide-react';

interface WritingDoc {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
}

const DB_NAME = 'dts_word_counter_db';
const STORE_NAME = 'documents';
const ACTIVE_KEY = 'dts_wc_active_doc_id';

function openDocsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGetAll(): Promise<WritingDoc[]> {
  const db = await openDocsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve((req.result as WritingDoc[]) || []);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(doc: WritingDoc): Promise<void> {
  const db = await openDocsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(doc);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDelete(id: string): Promise<void> {
  const db = await openDocsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function analyzeText(text: string) {
  const trimmed = text.trim();
  let words = 0;
  const wordFreq = new Map<string, number>();

  if (trimmed) {
    if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
      const seg = new Intl.Segmenter(undefined, { granularity: 'word' });
      for (const s of seg.segment(trimmed)) {
        if (s.isWordLike) {
          words++;
          const lower = s.segment.toLowerCase();
          if (lower.length >= 3) {
            wordFreq.set(lower, (wordFreq.get(lower) || 0) + 1);
          }
        }
      }
    } else {
      const matches = trimmed.split(/\s+/).filter(Boolean);
      words = matches.length;
      for (const w of matches) {
        const lower = w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
        if (lower.length >= 3) wordFreq.set(lower, (wordFreq.get(lower) || 0) + 1);
      }
    }
  }

  let chars = 0;
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const gSeg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    for (const _ of gSeg.segment(text)) chars++;
  } else {
    chars = Array.from(text).length;
  }

  const charsNoSpaces = text.replace(/\s/g, '').length;
  const sentences = trimmed ? trimmed.split(/[.!?।]+(?=\s|$)/).filter((s) => s.trim()).length : 0;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
  const lines = text ? text.split('\n').length : 0;

  const readMin = Math.floor(words / 200);
  const readSec = Math.round(((words % 200) / 200) * 60);
  const speakMin = Math.floor(words / 130);
  const speakSec = Math.round(((words % 130) / 130) * 60);

  const topKeywords = Array.from(wordFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({
      word,
      count,
      density: words > 0 ? ((count / words) * 100).toFixed(1) : '0.0',
    }));

  return {
    words,
    chars,
    charsNoSpaces,
    sentences,
    paragraphs,
    lines,
    readTime: `${readMin}m ${readSec}s`,
    speakTime: `${speakMin}m ${speakSec}s`,
    uniqueWords: wordFreq.size,
    topKeywords,
  };
}

export function WordCounterStudio() {
  const [docs, setDocs] = useState<WritingDoc[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [title, setTitle] = useState<string>('Untitled Document');
  const [content, setContent] = useState<string>('');
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>('saved');

  const [history, setHistory] = useState<string[]>(['']);
  const [histIdx, setHistIdx] = useState<number>(0);

  const [showDocs, setShowDocs] = useState<boolean>(false);
  const [showFind, setShowFind] = useState<boolean>(false);
  const [findText, setFindText] = useState<string>('');
  const [replaceText, setReplaceText] = useState<string>('');
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [fontSize, setFontSize] = useState<number>(15);
  const [advancedMode, setAdvancedMode] = useState<boolean>(true);
  const [wordGoal, setWordGoal] = useState<number>(500);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    if (!content.trim()) return;
    const utter = new SpeechSynthesisUtterance(content);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const toggleVoiceTyping = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        continuous: boolean;
        interimResults: boolean;
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      alert('Voice typing is not supported in this browser.');
      return;
    }
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onresult = (e) => {
      let added = '';
      for (let i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          added += e.results[i][0].transcript + ' ';
        }
      }
      if (added.trim()) {
        handleContentChange((content ? content + ' ' : '') + added.trim());
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const handlePrintIsolated = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) return;
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    doc.open();
    doc.write(`<!doctype html><html><head><title>${esc(title)}</title><style>
      @page { size: A4 portrait; margin: 16mm; }
      body { font-family: system-ui, sans-serif; color: #0F172A; line-height: 1.6; font-size: 11pt; }
      h1 { font-size: 18pt; margin-bottom: 12px; }
      p { white-space: pre-wrap; }
    </style></head><body><h1>${esc(title)}</h1><p>${esc(content)}</p></body></html>`);
    doc.close();
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1000);
    }, 150);
  };

  // Load documents from IndexedDB on mount
  useEffect(() => {
    let mounted = true;
    idbGetAll()
      .then((all) => {
        if (!mounted) return;
        if (all.length === 0) {
          const first: WritingDoc = {
            id: `doc-${Date.now()}`,
            title: 'Untitled Document',
            content: '',
            updatedAt: Date.now(),
          };
          idbPut(first).catch(() => {});
          localStorage.setItem(ACTIVE_KEY, first.id);
          setDocs([first]);
          setActiveId(first.id);
        } else {
          const sorted = all.sort((a, b) => b.updatedAt - a.updatedAt);
          setDocs(sorted);
          const savedActive = localStorage.getItem(ACTIVE_KEY);
          const target = sorted.find((d) => d.id === savedActive) ?? sorted[0];
          setActiveId(target.id);
          setTitle(target.title);
          setContent(target.content);
          setHistory([target.content]);
          setHistIdx(0);
        }
      })
      .catch(() => {
        setSaveState('error');
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Debounced IndexedDB autosave
  const scheduleSave = useCallback((id: string, nextTitle: string, nextContent: string) => {
    if (!id) return;
    setSaveState('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      const updated: WritingDoc = {
        id,
        title: nextTitle,
        content: nextContent,
        updatedAt: Date.now(),
      };
      try {
        await idbPut(updated);
        setDocs((prev) =>
          prev.map((d) => (d.id === id ? updated : d)).sort((a, b) => b.updatedAt - a.updatedAt)
        );
        setSaveState('saved');
      } catch {
        setSaveState('error');
      }
    }, 350);
  }, []);

  const handleContentChange = (next: string, recordHist = true) => {
    setContent(next);
    scheduleSave(activeId, title, next);
    if (recordHist) {
      setHistory((prev) => {
        const sliced = prev.slice(0, histIdx + 1);
        const updated = [...sliced, next].slice(-40);
        setHistIdx(updated.length - 1);
        return updated;
      });
    }
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    scheduleSave(activeId, nextTitle, content);
  };

  const handleNewDoc = async () => {
    const fresh: WritingDoc = {
      id: `doc-${Date.now()}`,
      title: 'Untitled Document',
      content: '',
      updatedAt: Date.now(),
    };
    await idbPut(fresh).catch(() => {});
    localStorage.setItem(ACTIVE_KEY, fresh.id);
    setDocs((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setTitle(fresh.title);
    setContent('');
    setHistory(['']);
    setHistIdx(0);
    setShowDocs(false);
  };

  const stats = useMemo(() => analyzeText(content), [content]);

  const handleExportTxt = () => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.trim().replace(/\s+/g, '-') || 'document'}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportPdf = async () => {
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const pageW = 595.28;
    const pageH = 841.89;
    const margin = 48;
    const maxW = pageW - margin * 2;
    let page = pdfDoc.addPage([pageW, pageH]);
    let y = pageH - margin;

    for (const para of content.split('\n')) {
      const words = para.split(/\s+/);
      let line = '';
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (font.widthOfTextAtSize(test, 11) > maxW && line) {
          if (y < margin + 16) {
            page = pdfDoc.addPage([pageW, pageH]);
            y = pageH - margin;
          }
          page.drawText(line, { x: margin, y, size: 11, font, color: rgb(0.08, 0.1, 0.15) });
          y -= 16;
          line = w;
        } else {
          line = test;
        }
      }
      if (y < margin + 16) {
        page = pdfDoc.addPage([pageW, pageH]);
        y = pageH - margin;
      }
      if (line) page.drawText(line, { x: margin, y, size: 11, font, color: rgb(0.08, 0.1, 0.15) });
      y -= 16;
    }

    const bytes = await pdfDoc.save();
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.trim().replace(/\s+/g, '-') || 'document'}.pdf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div
      className={`mx-auto max-w-[1440px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950 ${
        focusMode ? 'fixed inset-4 z-50 max-w-none' : ''
      }`}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleNewDoc}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
          >
            <FilePlus className="h-3.5 w-3.5" />
            <span>New</span>
          </button>
          <button
            type="button"
            onClick={() => setShowDocs((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span>Saved ({docs.length})</span>
          </button>
          <button
            type="button"
            disabled={histIdx <= 0}
            onClick={() => {
              const idx = histIdx - 1;
              setHistIdx(idx);
              handleContentChange(history[idx], false);
            }}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
            title="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={histIdx >= history.length - 1}
            onClick={() => {
              const idx = histIdx + 1;
              setHistIdx(idx);
              handleContentChange(history[idx], false);
            }}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 disabled:opacity-40"
            title="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowFind((s) => !s)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              showFind ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Find</span>
          </button>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(content)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Copy className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Copy</span>
          </button>
          <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Real Save Status */}
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
            {saveState === 'saving' && (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#2563EB]" />
                <span className="text-[#2563EB]">Saving...</span>
              </>
            )}
            {saveState === 'saved' && (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span className="text-emerald-700">Saved</span>
              </>
            )}
            {saveState === 'error' && (
              <>
                <AlertCircle className="h-3.5 w-3.5 text-red-600" />
                <span className="text-red-600">Save Failed</span>
              </>
            )}
          </span>

          <button
            type="button"
            onClick={handlePrintIsolated}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
            title="Print Document"
          >
            <Printer className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleExportTxt}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            TXT
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={() => setFocusMode((f) => !f)}
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-100"
            title="Focus Mode"
          >
            {focusMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
      </div>

      {/* Find & Replace Bar */}
      {showFind && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-blue-50/50 px-4 py-2.5">
          <input
            type="text"
            value={findText}
            onChange={(e) => setFindText(e.target.value)}
            placeholder="Find..."
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
          />
          <input
            type="text"
            value={replaceText}
            onChange={(e) => setReplaceText(e.target.value)}
            placeholder="Replace with..."
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              if (!findText) return;
              handleContentChange(content.split(findText).join(replaceText));
            }}
            className="rounded-lg bg-[#2563EB] px-3 py-1 text-xs font-bold text-white"
          >
            Replace All
          </button>
          <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px]">
        {/* Center Writing Editor */}
        <div className="relative flex flex-col p-4 sm:p-6">
          {showDocs && (
            <div className="mb-4 max-h-52 space-y-1.5 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-3">
              {docs.map((d) => (
                <div
                  key={d.id}
                  onClick={() => {
                    localStorage.setItem(ACTIVE_KEY, d.id);
                    setActiveId(d.id);
                    setTitle(d.title);
                    setContent(d.content);
                    setHistory([d.content]);
                    setHistIdx(0);
                    setShowDocs(false);
                  }}
                  className={`flex cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs ${
                    d.id === activeId ? 'bg-blue-100 font-bold text-[#2563EB]' : 'bg-white hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{d.title}</span>
                  {docs.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        idbDelete(d.id).catch(() => {});
                        setDocs((prev) => prev.filter((x) => x.id !== d.id));
                      }}
                      className="text-red-500 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
              ))}
              <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
          )}

          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Document Title"
            className="mb-3 border-b border-slate-200 pb-2 font-heading text-lg font-bold text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-800 dark:bg-transparent dark:text-white"
          />

          {/* Case Conversion Quick Bar */}
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            {[
              { label: 'UPPERCASE', fn: (s: string) => s.toUpperCase() },
              { label: 'lowercase', fn: (s: string) => s.toLowerCase() },
              {
                label: 'Title Case',
                fn: (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase()),
              },
              {
                label: 'Clean Spaces',
                fn: (s: string) => s.replace(/[ \t]+/g, ' ').trim(),
              },
            ].map((tool) => (
              <button
                key={tool.label}
                type="button"
                onClick={() => handleContentChange(tool.fn(content))}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#2563EB]"
              >
                {tool.label}
              </button>
            ))}
            <div className="ml-auto flex items-center gap-1 text-xs text-muted">
              <span>Size:</span>
              <input
                type="range"
                min={13}
                max={22}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-16 accent-[#2563EB]"
              />
              <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
            <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>

          <textarea
            value={content}
            onChange={(e) => handleContentChange(e.target.value)}
            placeholder="Start typing or paste your text here... Your work is automatically saved locally."
            style={{ fontSize: `${fontSize}px` }}
            className="min-h-[380px] w-full flex-1 resize-y rounded-2xl border border-slate-200 p-4 leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
          />
          <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>

        {/* Right Statistics Panel */}
        {!focusMode && advancedMode && (
          <div className="space-y-4 border-t border-slate-200 bg-[#F8FAFF] p-4 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#0F172A] dark:text-white">
              Live Statistics
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Words', value: stats.words },
                { label: 'Characters', value: stats.chars },
                { label: 'No Spaces', value: stats.charsNoSpaces },
                { label: 'Sentences', value: stats.sentences },
                { label: 'Paragraphs', value: stats.paragraphs },
                { label: 'Lines', value: stats.lines },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950"
                >
                  <p className="text-[11px] font-semibold text-muted">{s.label}</p>
                  <p className="mt-0.5 font-heading text-xl font-extrabold text-[#0F172A] dark:text-white">
                    {s.value}
                  </p>
                  <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
              ))}
              <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>

            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-950">
              <div className="flex justify-between">
                <span className="text-muted">Reading Time (est.)</span>
                <span className="font-bold text-[#2563EB]">{stats.readTime}</span>
                <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
              <div className="flex justify-between">
                <span className="text-muted">Speaking Time (est.)</span>
                <span className="font-bold text-[#0F172A] dark:text-white">{stats.speakTime}</span>
                <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
              <div className="flex justify-between">
                <span className="text-muted">Unique Words</span>
                <span className="font-bold text-[#0F172A] dark:text-white">{stats.uniqueWords}</span>
                <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
              <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>

            {/* Writing Goal */}
            <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1 text-[#0F172A] dark:text-white">
                  <Target className="h-3.5 w-3.5 text-[#2563EB]" />
                  Word Goal
                </span>
                <input
                  type="number"
                  min={50}
                  step={50}
                  value={wordGoal}
                  onChange={(e) => setWordGoal(Math.max(50, Number(e.target.value) || 50))}
                  className="w-16 rounded border border-slate-200 px-1.5 py-0.5 text-right text-xs font-bold"
                />
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-[#2563EB] transition-all"
                  style={{ width: `${Math.min(100, Math.round((stats.words / wordGoal) * 100))}%` }}
                />
              </div>
              <p className="mt-1 text-[11px] text-muted">
                {stats.words} / {wordGoal} words ({Math.min(100, Math.round((stats.words / wordGoal) * 100))}%)
              </p>
            </div>

            {stats.topKeywords.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
                <p className="mb-2 text-xs font-bold text-[#0F172A] dark:text-white">
                  Top Keywords
                </p>
                <div className="space-y-1.5">
                  {stats.topKeywords.map((kw) => (
                    <div key={kw.word} className="flex justify-between text-xs">
                      <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                        {kw.word}
                      </span>
                      <span className="font-bold text-[#2563EB]">
                        {kw.count} ({kw.density}%)
                      </span>
                      <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
                  ))}
                  <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
                <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
            )}
            <button
            type="button"
            onClick={toggleReadAloud}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isSpeaking ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Read Aloud"
          >
            {isSpeaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isSpeaking ? 'Stop' : 'Read'}</span>
          </button>
          <button
            type="button"
            onClick={toggleVoiceTyping}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              isListening ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-700'
            }`}
            title="Voice Typing"
          >
            {isListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{isListening ? 'Listening' : 'Voice'}</span>
          </button>
          <button
            type="button"
            onClick={() => setAdvancedMode((a) => !a)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            {advancedMode ? 'Basic' : 'Advanced'}
          </button>
        </div>
        )}
      </div>
    </div>
  );
}
