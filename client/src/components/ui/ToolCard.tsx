'use client';

import React from 'react';
import {
  ChevronRight,
  Heart,
  ImageDown,
  Crop,
  Eraser,
  FilePlus2,
  FileArchive,
  FileImage,
  Images,
  UserSquare2,
  QrCode,
  FileText,
  RefreshCw,
  PenTool,
  Scissors,
  Calendar,
  Calculator,
  Percent,
  Braces,
  AlignLeft,
} from 'lucide-react';
import { ToolItem } from '@/types/tool';

const ICON_MAP = {
  ImageDown,
  Crop,
  Eraser,
  FilePlus2,
  FileArchive,
  FileImage,
  Images,
  UserSquare2,
  QrCode,
  FileText,
  RefreshCw,
  PenTool,
  Scissors,
  Calendar,
  Calculator,
  Percent,
  Braces,
  AlignLeft,
};

interface ToolCardProps {
  tool: ToolItem;
  isFavorite: boolean;
  onToggleFavorite: (toolId: string) => void;
  onSelectTool: (tool: ToolItem) => void;
}

export function ToolCard({
  tool,
  isFavorite,
  onToggleFavorite,
  onSelectTool,
}: ToolCardProps) {
  const Icon = ICON_MAP[tool.iconName];

  return (
    <div
      className="group relative flex items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-primary/40"
    >
      <button
        type="button"
        onClick={() => onSelectTool(tool)}
        className="flex min-w-0 flex-1 items-center gap-3.5 text-left focus:outline-none"
        aria-label={`Open ${tool.name}`}
      >
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tool.iconBgClass} ${tool.iconColorClass} transition-transform duration-200 group-hover:scale-105`}
        >
          <Icon className="h-5 w-5" strokeWidth={2} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-heading text-[15px] font-semibold text-heading dark:text-white">
            {tool.name}
          </h3>
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted dark:text-slate-400">
            {tool.description}
          </p>
        </div>
      </button>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(tool.id);
          }}
          aria-label={isFavorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
          className={`rounded-lg p-1.5 transition-colors ${
            isFavorite
              ? 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40'
              : 'text-slate-300 opacity-0 group-hover:opacity-100 hover:bg-slate-100 hover:text-slate-500 focus:opacity-100 dark:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300'
          }`}
        >
          <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
        </button>
        <ChevronRight
          className="h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary dark:text-slate-500"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
