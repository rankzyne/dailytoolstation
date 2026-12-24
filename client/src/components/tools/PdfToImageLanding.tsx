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
  Images,
  SlidersHorizontal,
} from 'lucide-react';
import { PdfToImageTool } from '@/components/tools/PdfToImageTool';

const FAQS = [
  {
    q: 'How do I convert PDF pages to JPG, PNG, or WebP?',
    a: 'Upload one or more PDF files, select the pages you want, choose JPG, PNG, or WebP, and click Convert to Images.',
  },
  {
    q: 'How do I export at 300 DPI?',
    a: 'In the right-hand Export Settings panel, click 300 under Resolution (DPI) before clicking Convert to Images.',
  },
  {
    q: 'Can I convert specific pages only?',
    a: 'Yes. Use the checkboxes on each page card or the All, None, Odd, and Even buttons in the top toolbar.',
  },
  {
    q: 'Can I combine all PDF pages into one long image?',
    a: 'Yes. Switch Conversion Mode to Long Image to stack all selected pages vertically into a single image.',
  },
  {
    q: 'Are my PDF documents stored on a server?',
    a: 'No. All PDF rendering and image encoding happen locally inside your browser. Your documents are never uploaded or stored.',
  },
];

const RELATED_TOOLS = [
  { id: 'pdf-to-image', name: 'PDF to Image', active: true },
  { id: 'image-to-pdf', name: 'Image to PDF', active: false },
  { id: 'merge-pdf', name: 'Merge PDF', active: false },
  { id: 'compress-pdf', name: 'Compress PDF', active: false },
  { id: 'image-compressor', name: 'Image Compressor', active: false },
  { id: 'image-resizer', name: 'Image Resizer', active: false },
  { id: 'background-remover', name: 'Background Remover', active: false },
  { id: 'image-converter', name: 'Image Converter', active: false },
];

export function PdfToImageLanding() {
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
      <PdfToImageTool
        customEmptyState={(openFilePicker, handleDrop) => (
          <div className="space-y-6">
            {/* Full-Width Edge-to-Edge Hero Banner */}
            <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] -mt-14 w-screen overflow-hidden bg-gradient-to-br from-[#101c50] via-[#0750bc] to-[#0870fd] py-8 text-white shadow-lg sm:-mt-16 sm:py-10 lg:min-h-[360px]">
              <div aria-hidden="true" className="pointer-events-none absolute right-10 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[#00c7fc]/25 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-24 h-28 w-1/2 rotate-12 rounded-t-[50%] bg-gradient-to-r from-[#7c44ef] to-[#a777fc] opacity-60" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-3/4 -rotate-6 rounded-t-[50%] bg-gradient-to-r from-[#0170ff] to-[#0fe1fc] opacity-60" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-1/2 h-28 w-3/4 -rotate-12 rounded-t-[50%] bg-gradient-to-r from-[#1055ef] to-[#59d4ff] opacity-50" />

              <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
                <div className="lg:col-span-6">
                  <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-blue-200">
                    <Link href="/" className="transition-colors hover:text-white">
                      Home
                    </Link>
                    <span>&rsaquo;</span>
                    <Link href="/categories/pdf-tools" className="transition-colors hover:text-white">
                      PDF Tools
                    </Link>
                    <span>&rsaquo;</span>
                    <span className="text-white">PDF to Image</span>
                  </nav>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-100 backdrop-blur-sm">
                    Free Online Tool
                  </span>

                  <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[58px] lg:leading-[1.1]">
                    PDF to{' '}
                    <span className="relative inline-block bg-gradient-to-r from-[#20d8ee] to-[#7dd3fc] bg-clip-text text-transparent">
                      Image
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 160 14"
                        className="absolute -bottom-1.5 left-0 h-3 w-full text-[#20d8ee]"
                        fill="none"
                      >
                        <path
                          d="M2 10C45 3 115 2 158 8"
                          stroke="currentColor"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </h1>

                  <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
                    Convert PDF pages into high-quality images. Choose your format, resolution and
                    selected pages in seconds.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <Zap className="h-3.5 w-3.5 text-cyan-300" />
                      High Resolution
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <Images className="h-3.5 w-3.5 text-emerald-300" />
                      Batch Conversion
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
                      No Sign-up
                    </span>
                  </div>
                </div>

                {/* Right: PDF to Image Visual */}
                <div className="flex justify-center lg:col-span-6 lg:justify-end">
                  <div className="relative flex w-full max-w-[460px] select-none items-center justify-center gap-4 py-4">
                    <div className="relative h-44 w-32 -rotate-3 rounded-2xl border-2 border-white bg-white p-3.5 text-[#0F172A] shadow-2xl">
                      <span className="inline-block rounded bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                        PDF
                      </span>
                      <div className="mt-3 space-y-2">
                        <div className="h-2 w-full rounded bg-slate-200" />
                        <div className="h-2 w-4/5 rounded bg-slate-200" />
                        <div className="h-2 w-full rounded bg-slate-200" />
                      </div>
                    </div>

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#28EEFB] to-[#0CB7DF] text-white shadow-lg ring-2 ring-white/80">
                      <ArrowRight className="h-5 w-5 stroke-[2.75]" />
                    </div>

                    <div className="relative mt-4 w-[48%] rotate-3 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <Image
                          src="/images/tools/image-compressor/hero-original.png"
                          alt="Converted PDF page image"
                          width={280}
                          height={210}
                          priority
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="absolute bottom-2 right-2 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0F172A]">
                        JPG / PNG
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Balanced 3-Column Upload Section */}
            <div className="mx-auto max-w-[1440px]">
              <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[18%_64%_18%] lg:gap-0">
                <div className="hidden items-center justify-center lg:flex">
                  <div className="overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                    <Image
                      src="/images/tools/image-compressor/pdf-to-image.webp"
                      alt="PDF to Image"
                      width={200}
                      height={150}
                      className="h-[140px] w-[186px] object-cover"
                    />
                  </div>
                </div>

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
                    Supports: PDF &rarr; JPG, PNG, WebP &bull; Up to 300 DPI &bull; 100% Browser-Side
                  </p>
                </div>

                <div className="hidden items-center justify-center lg:flex">
                  <div className="flex flex-col items-center gap-3">
                    <span className="w-[104px] rounded-xl bg-[#F3E8FF] py-2 text-center text-xs font-extrabold tracking-wide text-[#7E22CE] shadow-sm">
                      JPG
                    </span>
                    <span className="w-[104px] rounded-xl bg-[#DCFCE7] py-2 text-center text-xs font-extrabold tracking-wide text-[#15803D] shadow-sm">
                      PNG
                    </span>
                    <span className="w-[104px] rounded-xl bg-[#FEF3C7] py-2 text-center text-xs font-extrabold tracking-wide text-[#C2410C] shadow-sm">
                      WebP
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
            { icon: Zap, title: 'High-Resolution Images', desc: 'Export at 72 to 300 DPI' },
            { icon: Images, title: 'Multiple Formats', desc: 'JPG, PNG, and WebP output' },
            { icon: SlidersHorizontal, title: 'Select Specific Pages', desc: 'All, Odd, Even, or custom' },
            { icon: ShieldCheck, title: 'Privacy First', desc: 'Runs locally in your browser' },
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

      {/* 3. How to Convert & Why Use */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl bg-[#F4F8FF] p-6 sm:p-8 lg:col-span-6 dark:bg-slate-900">
          <h2 className="font-heading text-xl font-extrabold text-[#0F172A] sm:text-2xl dark:text-white">
            How to <span className="text-[#2563EB]">Convert PDF to Image?</span>
          </h2>
          <p className="mt-1 text-xs text-muted">
            Export crisp images from any PDF in three simple steps.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { step: 1, icon: CloudUpload, title: 'Upload PDF', desc: 'Select or drag and drop PDF files' },
              { step: 2, icon: Layers, title: 'Pick Pages & DPI', desc: 'Choose pages, format & resolution' },
              { step: 3, icon: Download, title: 'Convert & Save', desc: 'Download images or ZIP archive' },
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
            Why Use Our PDF to Image Converter?
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-blue-100">
            {[
              'Export specific PDF pages or entire documents',
              'Support for JPG, PNG, and WebP up to 300 DPI',
              'Combine pages into a single long vertical image',
              '100% browser-side rendering with no file uploads',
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

      {/* 5. Related Tools */}
      <section className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-[28px] dark:text-white">
              Related <span className="text-[#2563EB]">PDF &amp; Image Tools</span>
            </h2>
            <p className="mt-1 text-sm text-muted">
              Explore more PDF and image editing tools.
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
          {RELATED_TOOLS.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.id}`}
              className={`group flex flex-col overflow-hidden rounded-[16px] border p-2.5 text-center transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                tool.active
                  ? 'border-[#2563EB] bg-[#F4F8FF] text-[#2563EB] shadow-sm dark:bg-blue-950/40'
                  : 'border-slate-200 bg-white text-[#0F172A] shadow-xs hover:border-[#2563EB]/40 dark:border-slate-800 dark:bg-slate-900 dark:text-white'
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100">
                <Image
                  src={`/images/tools/image-compressor/${tool.id}.webp`}
                  alt={tool.name}
                  width={240}
                  height={180}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <span className="mt-2.5 flex flex-1 items-center justify-center px-1 text-xs font-bold leading-snug">
                {tool.name}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
