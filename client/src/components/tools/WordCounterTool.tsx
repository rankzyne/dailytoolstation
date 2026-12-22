'use client';

import React, { useState } from 'react';

export function WordCounterTool() {
  const [text, setText] = useState('');

  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const chars = text.length;
  const charsNoSpaces = text.replace(/\s/g, '').length;
  const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim()).length : 0;
  const paragraphs = trimmed ? trimmed.split(/\n+/).filter((p) => p.trim()).length : 0;
  const readingMinutes = Math.max(1, Math.ceil(words / 200));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Words', value: words },
          { label: 'Characters', value: chars },
          { label: 'No Spaces', value: charsNoSpaces },
          { label: 'Sentences', value: sentences },
          { label: 'Paragraphs', value: paragraphs },
          { label: 'Reading Time', value: words === 0 ? '0 min' : `~${readingMinutes} min` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 text-center dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="font-heading text-2xl font-extrabold text-primary">{stat.value}</p>
            <p className="mt-0.5 text-xs font-medium text-muted">{stat.label}</p>
          </div>
        ))}
      </div>

      <textarea
        rows={10}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text here..."
        className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-sm text-[#0F172A] focus:border-primary focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
      />
    </div>
  );
}
