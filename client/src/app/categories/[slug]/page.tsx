import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TOOL_CATEGORIES, TOOLS } from '@/data/tools';
import { SITE_NAME, SITE_URL } from '@/config/site';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

const SLUG_TO_ID: Record<string, string> = {
  'pdf-tools': 'pdf',
  'image-tools': 'image',
  'business-tools': 'business',
  'calculators': 'calculators',
  'developer-tools': 'developer',
};

export function generateStaticParams() {
  return Object.keys(SLUG_TO_ID).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const catId = SLUG_TO_ID[slug];
  const category = TOOL_CATEGORIES.find((c) => c.id === catId);
  if (!category) return { title: `Category Not Found – ${SITE_NAME}` };

  return {
    title: `${category.name} – Free Online Tools | ${SITE_NAME}`,
    description: `${category.description}. Free browser-based ${category.name.toLowerCase()} on ${SITE_NAME}.`,
    alternates: {
      canonical: `/categories/${slug}`,
    },
    openGraph: {
      title: `${category.name} – Free Online Tools | ${SITE_NAME}`,
      description: category.description,
      url: `${SITE_URL}/categories/${slug}`,
      siteName: SITE_NAME,
      type: 'website',
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const catId = SLUG_TO_ID[slug];
  const category = TOOL_CATEGORIES.find((c) => c.id === catId);

  if (!category) {
    notFound();
  }

  const categoryTools = TOOLS.filter((t) => t.category === category.id && t.available);

  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-10 sm:px-6 lg:px-10">
        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-hover dark:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>All Tools</span>
        </Link>

        <div className="mt-4 border-b border-slate-200 pb-6 dark:border-slate-800">
          <h1 className="font-heading text-3xl font-extrabold text-[#0F172A] dark:text-white">
            {category.name}
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">{category.description}</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryTools.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <h2 className="font-heading text-base font-bold text-[#0F172A] group-hover:text-primary dark:text-white">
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
