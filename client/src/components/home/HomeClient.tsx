'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ToolItem } from '@/types/tool';
import { useToolPreferences } from '@/hooks/useToolPreferences';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/home/HeroSection';
import { ToolSearch } from '@/components/home/ToolSearch';
import { FeaturedTools } from '@/components/home/FeaturedTools';
import { RecentlyUsed } from '@/components/home/RecentlyUsed';
import { HowItWorks } from '@/components/home/HowItWorks';
import { Benefits } from '@/components/home/Benefits';
import { FAQSection } from '@/components/home/FAQSection';
import { ComingSoonModal } from '@/components/ui/ComingSoonModal';

export function HomeClient() {
  const router = useRouter();
  const { favorites, recentIds, toggleFavorite, recordRecent, clearRecent } =
    useToolPreferences();
  const [selectedTool, setSelectedTool] = useState<ToolItem | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const handleSelectTool = (tool: ToolItem) => {
    recordRecent(tool.id);
    if (tool.available) {
      router.push(`/tools/${tool.id}`);
      return;
    }
    setSelectedTool(tool);
  };

  const handleFocusSearch = () => {
    searchInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 250);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header
        onFocusSearch={handleFocusSearch}
        favoritesCount={favorites.length}
      />

      <main className="flex-1">
        <HeroSection />
        <ToolSearch
          inputRef={searchInputRef}
          onSelectTool={handleSelectTool}
        />
        <FeaturedTools
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onSelectTool={handleSelectTool}
        />
        <RecentlyUsed
          recentIds={recentIds}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
          onSelectTool={handleSelectTool}
          onClearRecent={clearRecent}
        />
        <HowItWorks />
        <Benefits />
        <FAQSection />
      </main>

      <Footer />

      <ComingSoonModal
        tool={selectedTool}
        onClose={() => setSelectedTool(null)}
      />
    </div>
  );
}
