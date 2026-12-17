'use client';

import React from 'react';
import Link from 'next/link';
import { Flame, ArrowRight } from 'lucide-react';
import { TOOLS } from '@/data/tools';
import { ToolItem } from '@/types/tool';
import { ToolCard } from '@/components/ui/ToolCard';

interface FeaturedToolsProps {
  favorites: string[];
  onToggleFavorite: (toolId: string) => void;
  onSelectTool: (tool: ToolItem) => void;
}

export function FeaturedTools({
  favorites,
  onToggleFavorite,
  onSelectTool,
}: FeaturedToolsProps) {
  const featuredTools = TOOLS.filter((t) => t.featured);

  return (
    <section id="featured-tools" className="py-6 sm:py-8">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-amber-500" aria-hidden="true" />
                  <h2 className="font-heading text-xl font-bold text-heading sm:text-2xl dark:text-white">
                    Featured Tools
                  </h2>
                </div>
                <p className="mt-1 text-sm text-muted dark:text-slate-400">
                  Your everyday essentials, all in one place.
                </p>
              </div>

              <Link
                href="/tools"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary-hover dark:text-blue-400"
              >
                <span>View All Tools</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {featuredTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  isFavorite={favorites.includes(tool.id)}
                  onToggleFavorite={onToggleFavorite}
                  onSelectTool={onSelectTool}
                />
              ))}
            </div>
          </div>
        </div>
    </section>
  );
}
