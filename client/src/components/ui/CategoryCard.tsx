import React from 'react';
import {
  FileText,
  Image as ImageIcon,
  Briefcase,
  Code2,
  Sparkles,
  ChevronRight,
  Calculator,
} from 'lucide-react';
import { ToolCategory } from '@/types/tool';

const CATEGORY_ICONS = {
  pdf: FileText,
  image: ImageIcon,
  business: Briefcase,
  developer: Code2,
  calculators: Calculator,
  ai: Sparkles,
};

interface CategoryCardProps {
  category: ToolCategory;
  toolCount: number;
}

export function CategoryCard({ category, toolCount }: CategoryCardProps) {
  const Icon = CATEGORY_ICONS[category.id];

  return (
    <a
      href={category.href}
      className={`group flex flex-col justify-between rounded-2xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover ${category.bgClass} ${category.borderClass}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${category.iconBgClass}`}
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
          </div>
          <div>
            <h3 className="font-heading text-[15px] font-bold text-heading dark:text-white">
              {category.name}
            </h3>
            <p className="text-xs font-medium text-muted dark:text-slate-400">
              {category.comingSoon ? (
                <span className="inline-flex items-center rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  Coming Soon
                </span>
              ) : (
                `${toolCount} planned tools`
              )}
            </p>
          </div>
        </div>
        <ChevronRight
          className="mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-heading dark:group-hover:text-white"
          aria-hidden="true"
        />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-body dark:text-slate-300">
        {category.description}
      </p>
    </a>
  );
}
