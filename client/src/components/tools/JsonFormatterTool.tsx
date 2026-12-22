'use client';

import React, { useState } from 'react';
import { Copy, Check, Minimize2, Sparkles, Download, Trash2 } from 'lucide-react';

export function JsonFormatterTool() {
  const [input, setInput] = useState('{"site":"DailyToolStation","free":true,"tools":["PDF","Image","Calculators"]}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const formatJson = (spaces: number) => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, spaces));
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON');
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'formatted.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => formatJson(2)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-hover"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Format (2 Spaces)
        </button>
        <button
          type="button"
          onClick={() => formatJson(0)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
        >
          <Minimize2 className="h-3.5 w-3.5" />
          Minify
        </button>
        <button
          type="button"
          onClick={handleCopy}
          disabled={!output}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={!output}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700"
        >
          <Download className="h-3.5 w-3.5" />
          Download .json
        </button>
        <button
          type="button"
          onClick={() => {
            setInput('');
            setOutput('');
            setError('');
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-muted hover:text-rose-600 dark:border-slate-700"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-400">
          JSON Error: {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <textarea
          rows={14}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste raw JSON here..."
          className="w-full rounded-2xl border border-slate-200 bg-white p-4 font-mono text-xs text-[#0F172A] focus:border-primary focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        />
        <textarea
          rows={14}
          value={output}
          readOnly
          placeholder="Formatted JSON output..."
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs text-[#0F172A] focus:outline-none dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
        />
      </div>
    </div>
  );
}
