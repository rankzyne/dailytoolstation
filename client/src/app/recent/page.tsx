'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clock, Trash2, ArrowRight } from 'lucide-react';
import { TOOLS } from '@/data/tools';
import { ToolItem } from '@/types/tool';
import { useToolPreferences } from '@/hooks/useToolPreferences';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ToolCard } from '@/components/ui/ToolCard';

export default function RecentPage() {
  const router = useRouter();
  const { favorites, recentIds, toggleFavorite, recordRecent, clearRecent } =
    useToolPreferences();

  const recentTools = recentIds
    .map((id) => TOOLS.find((t) => t.id === id))
    .filter((t): t is ToolItem => Boolean(t));

  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header favoritesCount={favorites.length} />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-10 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <Clock className="h-6 w-6 text-primary" />
            <div>
              <h1 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
                Recently Used Tools
              </h1>
              <p className="mt-1 text-sm text-muted">
                Your recent tool activity saved locally in your browser.
              </p>
            </div>
          </div>

          {recentTools.length > 0 && (
            <button
              type="button"
              onClick={clearRecent}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-muted transition-colors hover:bg-slate-100 hover:text-heading dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {recentTools.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recentTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={favorites.includes(tool.id)}
                onToggleFavorite={toggleFavorite}
                onSelectTool={(t) => {
                  recordRecent(t.id);
                  router.push(`/tools/${t.id}`);
                }}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900/40">
            <Clock className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-700" />
            <h2 className="mt-3 font-heading text-lg font-bold text-[#0F172A] dark:text-white">
              No recent history yet
            </h2>
            <p className="mt-1 text-sm text-muted">
              Open any tool to see your recently used history here.
            </p>
            <Link
              href="/tools"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              <span>Browse All Tools</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
