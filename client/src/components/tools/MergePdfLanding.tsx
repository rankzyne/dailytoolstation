'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  ChevronDown,
  Upload,
  ArrowRight,
  Zap,
  CloudUpload,
  Layers,
  Download,
  FileText,
  ArrowUpDown,
} from 'lucide-react';
import { MergePdfTool } from '@/components/tools/MergePdfTool';

const FAQS = [
  {
    q: 'How do I merge PDF files?',
    a: 'Upload two or more PDF files, arrange them in your preferred order using the up/down controls, and click Merge PDFs to download the combined document.',
  },
  {
    q: 'Can I rearrange PDF files before merging?',
    a: 'Yes. You can reorder any uploaded PDF file or remove unwanted files before generating the final merged PDF.',
  },
  {
    q: 'Can I merge password-protected PDFs?',
    a: 'Encrypted or password-protected PDFs cannot be merged unless they are unlocked first. If an encrypted file is detected, an error message will notify you.',
  },
  {
    q: 'Will merging reduce document quality?',
    a: 'No. Merging uses pdf-lib to copy original PDF pages directly without rasterizing them, preserving selectable text, vector graphics, and original page dimensions.',
  },
  {
    q: 'How many PDFs can I merge?',
    a: 'You can merge multiple PDF documents in a single session, limited only by your browser memory.',
  },
  {
    q: 'Are my PDF documents uploaded or stored?',
    a: 'No. All PDF merging happens locally inside your browser. Your documents are never uploaded to external servers or stored.',
  },
];

const RELATED_PDF_TOOLS = [
  { id: 'merge-pdf', name: 'Merge PDF', active: true },
  { id: 'split-pdf', name: 'Split PDF', active: false },
  { id: 'compress-pdf', name: 'Compress PDF', active: false },
  { id: 'pdf-to-image', name: 'PDF to Image', active: false },
  { id: 'image-to-pdf', name: 'Image to PDF', active: false },
  { id: 'rotate-pdf', name: 'Rotate PDF', active: false },
  { id: 'organize-pdf', name: 'Organize PDF', active: false },
  { id: 'pdf-to-word', name: 'PDF to Word', active: false },
];

export function MergePdfLanding() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const prev = document.documentElement.style.overflowX;
    document.documentElement.style.overflowX = 'clip';
    return () => {
      document.documentElement.style.overflowX = prev;
    };
  }, []);

  return (
    <div className="mx-auto max-w-[1400px] space-y-10 pb-12">
      {/* 1. Dark Navy-to-Electric-Blue Hero + Single Functional Upload Area */}
      <MergePdfTool
        customEmptyState={(openFilePicker, handleDrop) => (
          <div className="space-y-6">
            {/* Full-Width Edge-to-Edge Hero Banner */}
            <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] -mt-14 w-screen overflow-hidden bg-gradient-to-br from-[#101c50] via-[#0750bc] to-[#0870fd] py-8 text-white shadow-lg sm:-mt-16 sm:py-10 lg:min-h-[360px]">
              {/* Cyan glow & layered waves */}
              <div aria-hidden="true" className="pointer-events-none absolute right-10 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[#00c7fc]/25 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-24 h-28 w-1/2 rotate-12 rounded-t-[50%] bg-gradient-to-r from-[#7c44ef] to-[#a777fc] opacity-60" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-3/4 -rotate-6 rounded-t-[50%] bg-gradient-to-r from-[#0170ff] to-[#0fe1fc] opacity-60" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-1/2 h-28 w-3/4 -rotate-12 rounded-t-[50%] bg-gradient-to-r from-[#1055ef] to-[#59d4ff] opacity-50" />

              <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
                <div className="lg:col-span-6">
                  {/* Breadcrumb inside Hero */}
                  <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-blue-200">
                    <Link href="/" className="transition-colors hover:text-white">
                      Home
                    </Link>
                    <span>&rsaquo;</span>
                    <Link href="/categories/pdf-tools" className="transition-colors hover:text-white">
                      PDF Tools
                    </Link>
                    <span>&rsaquo;</span>
                    <span className="text-white">Merge PDF</span>
                  </nav>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-100 backdrop-blur-sm">
                    Free Online Tool
                  </span>

                  <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[58px] lg:leading-[1.1]">
                    Merge{' '}
                    <span className="relative inline-block bg-gradient-to-r from-[#20d8ee] to-[#7dd3fc] bg-clip-text text-transparent">
                      PDF
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 120 14"
                        className="absolute -bottom-1.5 left-0 h-3 w-full text-[#20d8ee]"
                        fill="none"
                      >
                        <path
                          d="M2 10C35 3 85 2 118 8"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </h1>

                  <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
                    Combine multiple PDF files into one organized document. Reorder, preview and
                    customize pages before merging.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <Zap className="h-3.5 w-3.5 text-cyan-300" />
                      Fast &amp; Easy
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <ArrowUpDown className="h-3.5 w-3.5 text-emerald-300" />
                      Reorder Pages
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
                      No Sign-up
                    </span>
                  </div>
                </div>

                {/* Right: Document Merge Visual */}
                <div className="flex justify-center lg:col-span-6 lg:justify-end">
                  <div className="relative flex w-full max-w-[480px] select-none items-center justify-center gap-4 py-4">
                    {/* Left: Multiple Separate PDF Documents */}
                    <div className="relative flex items-center">
                      <div className="h-36 w-28 -rotate-6 rounded-2xl border-2 border-slate-200 bg-white p-3 text-[#0F172A] shadow-xl">
                        <span className="inline-block rounded bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          PDF 1
                        </span>
                        <div className="mt-3 space-y-1.5">
                          <div className="h-2 w-full rounded bg-slate-200" />
                          <div className="h-2 w-4/5 rounded bg-slate-200" />
                          <div className="h-2 w-3/5 rounded bg-slate-200" />
                        </div>
                      </div>
                      <div className="-ml-10 mt-4 h-36 w-28 rotate-3 rounded-2xl border-2 border-slate-200 bg-white p-3 text-[#0F172A] shadow-2xl">
                        <span className="inline-block rounded bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          PDF 2
                        </span>
                        <div className="mt-3 space-y-1.5">
                          <div className="h-2 w-full rounded bg-slate-200" />
                          <div className="h-2 w-5/6 rounded bg-slate-200" />
                          <div className="h-2 w-2/3 rounded bg-slate-200" />
                        </div>
                      </div>
                    </div>

                    {/* Curved Turquoise Merge Arrow */}
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#28EEFB] to-[#0CB7DF] text-white shadow-lg ring-2 ring-white/80">
                      <ArrowRight className="h-5 w-5 stroke-[2.75]" />
                    </div>

                    {/* Right: Combined PDF Document */}
                    <div className="relative h-44 w-32 rotate-2 rounded-2xl border-2 border-white bg-white p-3.5 text-[#0F172A] shadow-2xl">
                      <span className="inline-block rounded bg-[#2563EB] px-2 py-0.5 text-[10px] font-extrabold text-white">
                        MERGED PDF
                      </span>
                      <div className="mt-3 space-y-2">
                        <div className="h-2 w-full rounded bg-slate-200" />
                        <div className="h-2 w-5/6 rounded bg-slate-200" />
                        <div className="h-2 w-full rounded bg-slate-200" />
                        <div className="h-2 w-3/4 rounded bg-slate-200" />
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Ready
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Balanced 3-Column Upload Section */}
            <div className="mx-auto max-w-[1440px]">
              <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[18%_64%_18%] lg:gap-0">
                {/* Left Stacked PDF Artwork (18%) */}
                <div className="hidden items-center justify-center lg:flex">
                  <div className="relative overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                    <Image
                      src="/images/tools/image-compressor/image-to-pdf.webp"
                      alt="PDF documents"
                      width={200}
                      height={150}
                      className="h-[140px] w-[186px] object-cover"
                    />
                  </div>
                </div>

                {/* Central Upload Container (64%) */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    setIsDragging(false);
                    handleDrop(e);
                  }}
                  className={`flex min-h-[260px] w-full flex-col items-center justify-center rounded-[24px] border-2 border-dashed px-6 py-7 text-center transition-all duration-200 ${
                    isDragging
                      ? 'scale-[1.01] border-[#2563EB] bg-blue-50/90 shadow-md dark:bg-slate-800'
                      : 'border-[#3B82F6]/70 bg-gradient-to-b from-[#F4F8FF] to-[#EBF2FF] shadow-xs hover:border-[#2563EB] dark:border-blue-800 dark:from-slate-900 dark:to-slate-900'
                  }`}
                >
                  <CloudUpload className="h-12 w-12 text-[#2563EB]" />
                  <h2 className="mt-2.5 font-heading text-xl font-bold text-[#0F172A] sm:text-2xl dark:text-white">
                    Drag &amp; drop your PDF files here
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    or{' '}
                    <button
                      type="button"
                      onClick={openFilePicker}
                      className="font-semibold text-[#2563EB] underline underline-offset-2 hover:text-[#1D4ED8]"
                    >
                      browse files
                    </button>
                  </p>

                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-8 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/30"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Select PDF Files</span>
                  </button>

                  <p className="mt-3.5 text-xs text-muted">
                    Supports: PDF &bull; Multiple Files &bull; 100% Browser-Side
                  </p>
                </div>

                {/* Right-Side Format Badges (18%) */}
                <div className="hidden items-center justify-center lg:flex">
                  <div className="relative flex flex-col items-center gap-3">
                    <span className="w-[104px] rounded-xl bg-rose-100 py-2 text-center text-xs font-extrabold tracking-wide text-rose-700 shadow-sm">
                      PDF
                    </span>
                    <span className="w-[104px] rounded-xl bg-blue-100 py-2 text-center text-xs font-extrabold tracking-wide text-blue-700 shadow-sm">
                      MULTI-PAGE
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      />

      {/* 2. Key Features Row */}
      <section className="mx-auto max-w-[1440px] bg-white py-4 dark:bg-slate-950">
        <div className="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-4">
          {[
            { icon: Zap, title: 'Fast PDF Merging', desc: 'Combine PDFs in seconds' },
            { icon: ArrowUpDown, title: 'Drag & Reorder', desc: 'Arrange documents in any order' },
            { icon: FileText, title: 'High-Quality Output', desc: 'Preserves text and vectors' },
            { icon: ShieldCheck, title: 'Privacy First', desc: 'Processed locally in browser' },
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

      {/* 3. How to Merge PDF & Why Use Our PDF Merger */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl bg-[#F4F8FF] p-6 sm:p-8 lg:col-span-6 dark:bg-slate-900">
          <h2 className="font-heading text-xl font-extrabold text-[#0F172A] sm:text-2xl dark:text-white">
            How to <span className="text-[#2563EB]">Merge PDF Files?</span>
          </h2>
          <p className="mt-1 text-xs text-muted">
            Combine multiple PDF documents in three simple steps.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { step: 1, icon: CloudUpload, title: 'Upload PDFs', desc: 'Select or drag and drop PDF files' },
              { step: 2, icon: Layers, title: 'Organize Order', desc: 'Arrange documents in sequence' },
              { step: 3, icon: Download, title: 'Merge & Download', desc: 'Save your combined PDF file' },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="relative flex flex-col items-center rounded-2xl bg-white p-4 text-center shadow-xs dark:bg-slate-800">
                  <span className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
                    {s.step}
                  </span>
                  <Icon className="h-7 w-7 text-[#2563EB]" />
                  <h3 className="mt-2 font-heading text-xs font-bold text-[#0F172A] dark:text-white">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-[11px] leading-snug text-muted">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F2A6B] via-[#1D4ED8] to-[#2563EB] p-6 text-white shadow-md sm:p-8 lg:col-span-6">
          <h2 className="font-heading text-xl font-extrabold sm:text-2xl">
            Why Use Our PDF Merger?
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-blue-100">
            {[
              'Combine multiple PDF documents into one file',
              'Preserve original page dimensions and selectable text',
              'Reorder or remove files before merging',
              '100% browser-side processing with no file uploads',
              'Free to use with no sign-up required',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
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

      {/* 5. Related PDF Tools */}
      <section className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-[28px] dark:text-white">
              Related <span className="text-[#2563EB]">PDF Tools</span>
            </h2>
            <p className="mt-1 text-sm text-muted">
              Explore more PDF editing and conversion tools.
            </p>
          </div>
          <Link
            href="/categories/pdf-tools"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/40 bg-white px-5 py-2.5 text-xs font-bold text-[#2563EB] shadow-xs transition-colors hover:bg-[#F4F8FF] dark:bg-slate-900"
          >
            <span>View All PDF Tools</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4 xl:grid-cols-8">
          {RELATED_PDF_TOOLS.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.id}`}
              className={`group flex flex-col items-center justify-center rounded-[16px] border p-4 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                tool.active
                  ? 'border-[#2563EB] bg-[#F4F8FF] text-[#2563EB] shadow-sm dark:bg-blue-950/40'
                  : 'border-slate-200 bg-white text-[#0F172A] shadow-xs hover:border-[#2563EB]/40 dark:border-slate-800 dark:bg-slate-900 dark:text-white'
              }`}
            >
              <FileText className={`h-7 w-7 ${tool.active ? 'text-[#2563EB]' : 'text-rose-500'}`} />
              <span className="mt-2.5 text-xs font-bold leading-snug">{tool.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
