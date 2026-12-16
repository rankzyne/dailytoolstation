'use client';

import React from 'react';
import { Clock, Trash2 } from 'lucide-react';
import { TOOLS } from '@/data/tools';
import { ToolItem } from '@/types/tool';
import { ToolCard } from '@/components/ui/ToolCard';

interface RecentlyUsedProps {
  recentIds: string[];
  favorites: string[];
  onToggleFavorite: (toolId: string) => void;
  onSelectTool: (tool: ToolItem) => void;
  onClearRecent: () => void;
}

export function RecentlyUsed({
  recentIds,
  favorites,
  onToggleFavorite,
  onSelectTool,
  onClearRecent,
}: RecentlyUsedProps) {
  const recentTools = recentIds
    .map((id) => TOOLS.find((t) => t.id === id))
    .filter((t): t is ToolItem => Boolean(t));

  return (
    <section id="recently-used" className="py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" aria-hidden="true" />
            <h2 className="font-heading text-xl font-bold text-heading sm:text-2xl dark:text-white">
              Recently Used Tools
            </h2>
          </div>

          {recentTools.length > 0 && (
            <button
              type="button"
              onClick={onClearRecent}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-slate-100 hover:text-heading dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {recentTools.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {recentTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={favorites.includes(tool.id)}
                onToggleFavorite={onToggleFavorite}
                onSelectTool={onSelectTool}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-8 text-center dark:border-slate-800 dark:bg-slate-900/40">
            <p className="text-sm text-muted dark:text-slate-400">
              No recently selected tools yet. Click any tool above to see your
              local history here.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
