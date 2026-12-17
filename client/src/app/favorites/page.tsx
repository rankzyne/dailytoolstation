'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, ArrowRight } from 'lucide-react';
import { TOOLS } from '@/data/tools';
import { useToolPreferences } from '@/hooks/useToolPreferences';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ToolCard } from '@/components/ui/ToolCard';

export default function FavoritesPage() {
  const router = useRouter();
  const { favorites, toggleFavorite, recordRecent } = useToolPreferences();
  const favoriteTools = TOOLS.filter((t) => favorites.includes(t.id));

  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header favoritesCount={favorites.length} />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-10 sm:px-6 lg:px-10">
        <div className="flex items-center gap-2.5 border-b border-slate-200 pb-6 dark:border-slate-800">
          <Heart className="h-6 w-6 text-rose-500" />
          <div>
            <h1 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
              Favorite Tools
            </h1>
            <p className="mt-1 text-sm text-muted">
              Your saved tools stored locally in your browser.
            </p>
          </div>
        </div>

        {favoriteTools.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {favoriteTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={true}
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
            <Heart className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-700" />
            <h2 className="mt-3 font-heading text-lg font-bold text-[#0F172A] dark:text-white">
              No favorite tools yet
            </h2>
            <p className="mt-1 text-sm text-muted">
              Click the heart icon on any tool card to save it here for quick access.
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
