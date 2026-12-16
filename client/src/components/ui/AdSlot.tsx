import React from 'react';
import { ImageIcon, Info } from 'lucide-react';

interface AdSlotProps {
  className?: string;
  label?: string;
}

export function AdSlot({ className = '', label = 'Advertisement' }: AdSlotProps) {
  return (
    <aside
      aria-label={label}
      className={`flex min-h-[260px] w-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-gradient-to-b from-[#F8FAFF] to-[#EEF4FF] p-4 dark:border-slate-800 dark:from-slate-900/70 dark:to-slate-900/90 ${className}`}
    >
      <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-muted dark:text-slate-400">
        <span>{label}</span>
        <Info className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
      </div>

      <div className="my-auto flex flex-col items-center justify-center py-6 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-200/70 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
          <ImageIcon className="h-6 w-6" />
        </div>
        <p className="font-heading text-sm font-semibold text-slate-600 dark:text-slate-300">
          Your Ad Here
        </p>
        <p className="mt-1 text-xs text-muted dark:text-slate-500">
          Google AdSense Ready
        </p>
      </div>

      <div className="h-1" aria-hidden="true" />
    </aside>
  );
}
