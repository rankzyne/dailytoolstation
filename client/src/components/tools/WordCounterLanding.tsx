'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ShieldCheck,
  UserCheck,
  ChevronDown,
  ArrowRight,
  Zap,
  Save,
  FileText,
  Clock,
} from 'lucide-react';
import { WordCounterTool } from '@/components/tools/WordCounterTool';

const FAQS = [
  {
    q: 'Will my text remain after closing the browser?',
    a: 'Yes. Your documents are automatically saved locally in your browser using IndexedDB, so they survive page refreshes, tab closures, and browser restarts on the same device.',
  },
  {
    q: 'Does Word Counter support Hindi and Unicode text?',
    a: 'Yes. It uses Intl.Segmenter when supported to count words and grapheme clusters accurately across English, Hindi, emoji, and mixed-language text.',
  },
  {
    q: 'How is reading time calculated?',
    a: 'Reading time is estimated using an average reading speed of 200 words per minute, and speaking time is estimated at 130 words per minute.',
  },
  {
    q: 'Is my writing shared with external servers?',
    a: 'No. All counting, keyword density analysis, and document saving run 100% locally inside your browser.',
  },
];

const RELATED_TOOLS = [
  { id: 'resume-builder', name: 'Resume Builder', active: false },
  { id: 'merge-pdf', name: 'Merge PDF', active: false },
  { id: 'compress-pdf', name: 'Compress PDF', active: false },
  { id: 'image-to-pdf', name: 'Image to PDF', active: false },
  { id: 'pdf-to-image', name: 'PDF to Image', active: false },
  { id: 'qr-code-generator', name: 'QR Code Generator', active: false },
  { id: 'image-compressor', name: 'Image Compressor', active: false },
  { id: 'passport-photo-maker', name: 'Passport Photo Maker', active: false },
];

export function WordCounterLanding() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const prev = document.documentElement.style.overflowX;
    document.documentElement.style.overflowX = 'clip';
    return () => {
      document.documentElement.style.overflowX = prev;
    };
  }, []);

  return (
    <div className="mx-auto max-w-[1400px] space-y-10 pb-12">
      {/* 1. Compact Dark Navy-to-Electric-Blue Hero */}
      <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] -mt-14 w-screen overflow-hidden bg-gradient-to-br from-[#101c50] via-[#0750bc] to-[#0870fd] py-8 text-white shadow-lg sm:-mt-16 sm:py-10 lg:min-h-[280px]">
        <div aria-hidden="true" className="pointer-events-none absolute right-10 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[#00c7fc]/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-24 h-28 w-1/2 rotate-12 rounded-t-[50%] bg-gradient-to-r from-[#7c44ef] to-[#a777fc] opacity-60" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-blue-200">
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <span>&rsaquo;</span>
            <Link href="/tools" className="transition-colors hover:text-white">
              All Tools
            </Link>
            <span>&rsaquo;</span>
            <span className="text-white">Word Counter</span>
          </nav>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-100 backdrop-blur-sm">
            Free Writing Studio
          </span>

          <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
            Word{' '}
            <span className="bg-gradient-to-r from-[#20d8ee] to-[#7dd3fc] bg-clip-text text-transparent">
              Counter
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-blue-100 sm:text-lg">
            Count words, characters, sentences and paragraphs in real time. Analyze your writing,
            track reading time and automatically save your work.
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
              <Zap className="h-3.5 w-3.5 text-cyan-300" />
              Real-Time Analysis
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
              <Save className="h-3.5 w-3.5 text-emerald-300" />
              Automatic Saving
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
              <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
              Privacy First
            </span>
          </div>
        </div>
      </div>

      {/* 2. Interactive Writing Studio */}
      <WordCounterTool />

      {/* 3. Key Features Row */}
      <section className="mx-auto max-w-[1440px] bg-white py-4 dark:bg-slate-950">
        <div className="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-4">
          {[
            { icon: Zap, title: 'Accurate Word Count', desc: 'Unicode, English & Hindi support' },
            { icon: Save, title: 'IndexedDB Autosave', desc: 'Never lose drafts on refresh' },
            { icon: Clock, title: 'Reading & Speaking Time', desc: 'Instant WPM estimates' },
            { icon: ShieldCheck, title: 'Privacy First', desc: '100% local browser processing' },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="flex items-center gap-3.5">
                <Icon className="h-8 w-8 shrink-0 text-[#2563EB]" strokeWidth={1.75} />
                <div>
                  <h3 className="font-heading text-sm font-bold text-[#0F172A] dark:text-white">
                    {f.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. FAQ Accordion */}
      <section className="space-y-3">
        <h2 className="font-heading text-xl font-extrabold text-[#0F172A] sm:text-2xl dark:text-white">
          Frequently Asked <span className="text-[#2563EB]">Questions</span>
        </h2>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between px-5 py-3.5 text-left font-heading text-sm font-bold text-[#0F172A] dark:text-white"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180 text-primary' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-3 text-xs leading-relaxed text-body sm:text-sm dark:border-slate-800 dark:text-slate-300">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Related Tools */}
      <section className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-[28px] dark:text-white">
              Related <span className="text-[#2563EB]">Productivity Tools</span>
            </h2>
            <p className="mt-1 text-sm text-muted">
              Explore more writing, PDF, and image utilities.
            </p>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/40 bg-white px-5 py-2.5 text-xs font-bold text-[#2563EB] shadow-xs transition-colors hover:bg-[#F4F8FF] dark:bg-slate-900"
          >
            <span>View All Tools</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4 xl:grid-cols-8">
          {RELATED_TOOLS.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.id}`}
              className="group flex flex-col items-center justify-center rounded-[16px] border border-slate-200 bg-white p-4 text-center text-[#0F172A] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            >
              <FileText className="h-7 w-7 text-[#2563EB]" />
              <span className="mt-2.5 text-xs font-bold leading-snug">{tool.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
