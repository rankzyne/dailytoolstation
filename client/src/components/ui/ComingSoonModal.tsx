'use client';

import React, { useEffect } from 'react';
import { X, Clock, Sparkles } from 'lucide-react';
import { ToolItem } from '@/types/tool';

interface ComingSoonModalProps {
  tool: ToolItem | null;
  onClose: () => void;
}

export function ComingSoonModal({ tool, onClose }: ComingSoonModalProps) {
  useEffect(() => {
    if (!tool) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tool, onClose]);

  if (!tool) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
          <Clock className="h-4 w-4" />
          <span>Coming Soon</span>
        </div>

        <h3
          id="coming-soon-title"
          className="mt-2 font-heading text-xl font-bold text-heading dark:text-white"
        >
          {tool.name}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-body dark:text-slate-300">
          {tool.description}
        </p>

        <div className="mt-4 rounded-xl border border-blue-100 bg-surface-blue/70 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-blue-900/40 dark:bg-blue-950/30 dark:text-slate-300">
          <div className="flex items-center gap-1.5 font-semibold text-primary dark:text-blue-400">
            <Sparkles className="h-3.5 w-3.5" />
            <span>In Active Development</span>
          </div>
          <p className="mt-1">
            This tool is part of our upcoming release. We are building fast,
            privacy-first processing with zero signup required.
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
