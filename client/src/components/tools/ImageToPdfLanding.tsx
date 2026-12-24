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
  Images,
} from 'lucide-react';
import { ImageToPdfTool } from '@/components/tools/ImageToPdfTool';

const FAQS = [
  {
    q: 'Which image formats are supported?',
    a: 'You can upload JPG, JPEG, PNG, and WebP images and convert them into a combined PDF or separate PDFs.',
  },
  {
    q: 'Can multiple images be combined into one PDF?',
    a: 'Yes. Upload as many images as you need, drag and drop them into any order, and convert them into a single multi-page PDF.',
  },
  {
    q: 'Can I change page size and orientation?',
    a: 'Yes. Choose from A4, US Letter, A3, A5, or Original image size, and set Portrait, Landscape, or Auto orientation.',
  },
  {
    q: 'Can I create separate PDFs for each image?',
    a: 'Yes. Click Separate PDFs (ZIP) in the studio to export each image as its own PDF inside a single ZIP archive.',
  },
  {
    q: 'Are my uploaded photos stored?',
    a: 'No. All image-to-PDF conversion runs locally inside your browser. Your photos are never uploaded or stored.',
  },
];

const RELATED_TOOLS = [
  { id: 'image-to-pdf', name: 'Image to PDF', active: true },
  { id: 'pdf-to-image', name: 'PDF to Image', active: false },
  { id: 'merge-pdf', name: 'Merge PDF', active: false },
  { id: 'compress-pdf', name: 'Compress PDF', active: false },
  { id: 'image-resizer', name: 'Image Resizer', active: false },
  { id: 'image-compressor', name: 'Image Compressor', active: false },
  { id: 'background-remover', name: 'Background Remover', active: false },
  { id: 'image-converter', name: 'Image Converter', active: false },
];

export function ImageToPdfLanding() {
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
      <ImageToPdfTool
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
                    <span className="text-white">Image to PDF</span>
                  </nav>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-100 backdrop-blur-sm">
                    Free Online Tool
                  </span>

                  <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[58px] lg:leading-[1.1]">
                    Image to{' '}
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
                    Convert your images into professional PDF documents. Arrange, customize and
                    combine multiple photos in seconds.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <Images className="h-3.5 w-3.5 text-cyan-300" />
                      Multiple Images
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <FileText className="h-3.5 w-3.5 text-emerald-300" />
                      Custom Page Sizes
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
                      No Sign-up
                    </span>
                  </div>
                </div>

                {/* Right: Image to PDF Visual */}
                <div className="flex justify-center lg:col-span-6 lg:justify-end">
                  <div className="relative flex w-full max-w-[460px] select-none items-center justify-center gap-4 py-4">
                    <div className="relative w-[48%] -rotate-3 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <Image
                          src="/images/tools/image-compressor/hero-original.png"
                          alt="Source landscape photograph"
                          width={280}
                          height={210}
                          priority
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0F172A]">
                        JPG / PNG
                      </span>
                    </div>

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#28EEFB] to-[#0CB7DF] text-white shadow-lg ring-2 ring-white/80">
                      <ArrowRight className="h-5 w-5 stroke-[2.75]" />
                    </div>

                    <div className="relative mt-4 h-44 w-32 rotate-3 rounded-2xl border-2 border-white bg-white p-3 text-[#0F172A] shadow-2xl">
                      <span className="inline-block rounded bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                        PDF
                      </span>
                      <div className="mt-2 overflow-hidden rounded-lg border border-slate-200">
                        <Image
                          src="/images/tools/image-compressor/hero-original.png"
                          alt="Image inside PDF document"
                          width={140}
                          height={100}
                          priority
                          className="h-20 w-full object-cover"
                        />
                      </div>
                      <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                        <CheckCircle2 className="h-3.5 w-3.5" /> A4 Ready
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
                      src="/images/tools/image-compressor/image-to-pdf.webp"
                      alt="Image to PDF"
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
                    Drag &amp; drop your images here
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
                    <span>Select Images</span>
                  </button>

                  <p className="mt-3.5 text-xs text-muted">
                    Supports: JPG, PNG, WebP &bull; Multiple Images &bull; 100% Browser-Side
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
                    <span className="w-[104px] rounded-xl bg-rose-100 py-2 text-center text-xs font-extrabold tracking-wide text-rose-700 shadow-sm">
                      PDF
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
            { icon: Images, title: 'Multiple Images', desc: 'Combine photos into one PDF' },
            { icon: FileText, title: 'Custom Page Sizes', desc: 'A4, US Letter, A3, A5 & Original' },
            { icon: Zap, title: 'High-Quality Output', desc: 'Crisp image embedding' },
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
            How to <span className="text-[#2563EB]">Convert Images to PDF?</span>
          </h2>
          <p className="mt-1 text-xs text-muted">
            Create a polished PDF from your photos in three simple steps.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { step: 1, icon: CloudUpload, title: 'Upload Images', desc: 'Select or drag and drop photos' },
              { step: 2, icon: Layers, title: 'Customize Pages', desc: 'Set paper size, margins & order' },
              { step: 3, icon: Download, title: 'Convert & Save', desc: 'Download combined or separate PDFs' },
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
            Why Use Our Image to PDF Converter?
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-blue-100">
            {[
              'Combine photos, scans, and receipts into one PDF',
              'Live paper layout preview with A4, Letter, and custom margins',
              'Rotate, reorder, duplicate, or export separate PDFs as ZIP',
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
