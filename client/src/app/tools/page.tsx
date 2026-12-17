import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { TOOLS, TOOL_CATEGORIES } from '@/data/tools';
import { SITE_NAME, SITE_URL } from '@/config/site';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: `All Free Online Tools | ${SITE_NAME}`,
  description:
    'Browse all free online PDF, image, and business tools on DailyToolStation. Fast, private, and browser-based.',
  alternates: {
    canonical: '/tools',
  },
  openGraph: {
    title: `All Free Online Tools | ${SITE_NAME}`,
    description:
      'Browse all free online PDF, image, and business tools on DailyToolStation.',
    url: `${SITE_URL}/tools`,
    siteName: SITE_NAME,
    type: 'website',
  },
};

export default function AllToolsPage() {
  const availableTools = TOOLS.filter((t) => t.available);
  const activeCategories = TOOL_CATEGORIES.filter((c) => !c.comingSoon);

  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-10 sm:px-6 lg:px-10">
        <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <h1 className="font-heading text-3xl font-extrabold text-[#0F172A] dark:text-white">
            All Online Tools
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            {availableTools.length} free, fast, browser-based tools ready to use.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {activeCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.id}-tools`}
                className="rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-primary hover:bg-surface-blue hover:text-primary dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {availableTools.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <span className="inline-block rounded-full bg-surface-blue px-2.5 py-0.5 text-[11px] font-semibold text-primary dark:bg-blue-950/50 dark:text-blue-400">
                  {tool.categoryLabel}
                </span>
                <h2 className="mt-3 font-heading text-base font-bold text-[#0F172A] group-hover:text-primary dark:text-white">
                  {tool.name}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-muted dark:text-slate-400">
                  {tool.description}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                <span>Open Tool</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
