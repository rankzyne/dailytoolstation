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
  CloudUpload,
  PenTool,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import { SignatureResizerTool } from '@/components/tools/SignatureResizerTool';

const FAQS = [
  {
    q: 'How do I resize my signature to 10 KB or 20 KB?',
    a: 'Upload or draw your signature, choose your required dimensions (such as 140×60 or 300×100 px), select 10KB or 20KB under target size, and click Download Signature.',
  },
  {
    q: 'Can I remove the grey paper background from my signature photo?',
    a: 'Yes. Enable Auto Clean Paper Background in the studio to whiten or make the paper background transparent while keeping your handwriting strokes crisp.',
  },
  {
    q: 'Can I draw my signature directly online?',
    a: 'Yes. Click Draw Signature to sign with your mouse, finger, or stylus in black or blue ink and resize it immediately.',
  },
  {
    q: 'Are my signature images uploaded or stored?',
    a: 'No. All signature cleaning, drawing, resizing, and KB optimization happen locally inside your browser.',
  },
];

const RELATED_TOOLS = [
  { id: 'signature-resizer', name: 'Signature Resizer', active: true },
  { id: 'passport-photo-maker', name: 'Passport Photo Maker', active: false },
  { id: 'image-resizer', name: 'Image Resizer', active: false },
  { id: 'image-compressor', name: 'Image Compressor', active: false },
  { id: 'background-remover', name: 'Background Remover', active: false },
  { id: 'image-converter', name: 'Image Converter', active: false },
  { id: 'image-to-pdf', name: 'Image to PDF', active: false },
  { id: 'pdf-to-image', name: 'PDF to Image', active: false },
];

export function SignatureResizerLanding() {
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
      {/* 1. Dark Navy-to-Electric-Blue Hero + Upload / Draw Section */}
      <SignatureResizerTool
        customEmptyState={(openFilePicker, handleDrop, openDrawMode) => (
          <div className="space-y-6">
            <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] -mt-14 w-screen overflow-hidden bg-gradient-to-br from-[#101c50] via-[#0750bc] to-[#0870fd] py-8 text-white shadow-lg sm:-mt-16 sm:py-10 lg:min-h-[360px]">
              <div aria-hidden="true" className="pointer-events-none absolute right-10 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[#00c7fc]/25 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-24 h-28 w-1/2 rotate-12 rounded-t-[50%] bg-gradient-to-r from-[#7c44ef] to-[#a777fc] opacity-60" />
              <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-3/4 -rotate-6 rounded-t-[50%] bg-gradient-to-r from-[#0170ff] to-[#0fe1fc] opacity-60" />

              <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
                <div className="lg:col-span-6">
                  <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-blue-200">
                    <Link href="/" className="transition-colors hover:text-white">
                      Home
                    </Link>
                    <span>&rsaquo;</span>
                    <Link href="/categories/image-tools" className="transition-colors hover:text-white">
                      Image Tools
                    </Link>
                    <span>&rsaquo;</span>
                    <span className="text-white">Signature Resizer</span>
                  </nav>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-100 backdrop-blur-sm">
                    Free Online Tool
                  </span>

                  <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[58px] lg:leading-[1.1]">
                    Signature{' '}
                    <span className="bg-gradient-to-r from-[#20d8ee] to-[#7dd3fc] bg-clip-text text-transparent">
                      Resizer
                    </span>
                  </h1>

                  <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
                    Resize, crop and clean your signature for government exams, job applications,
                    banking and online forms. Set exact dimensions and file size with instant
                    downloads.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-cyan-300" />
                      Exact Dimensions
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                      Background Cleaning
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
                      Privacy First
                    </span>
                  </div>
                </div>

                <div className="flex justify-center lg:col-span-6 lg:justify-end">
                  <div className="relative w-full max-w-[420px] overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                    <Image
                      src="/images/tools/image-compressor/signature-resizer.webp"
                      alt="Handwritten signature resized for online forms"
                      width={420}
                      height={280}
                      priority
                      className="h-auto w-full object-cover"
                    />
                    <span className="absolute bottom-3 right-3 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700 shadow">
                      300&times;100 px &bull; 18 KB
                    </span>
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
                      src="/images/tools/image-compressor/signature-resizer.webp"
                      alt="Signature sample"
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
                    Drag &amp; drop your signature here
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

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={openFilePicker}
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-7 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      <Upload className="h-4 w-4" />
                      <span>Upload Signature</span>
                    </button>
                    <button
                      type="button"
                      onClick={openDrawMode}
                      className="inline-flex items-center gap-2 rounded-full border border-[#2563EB]/40 bg-white px-6 py-3 text-sm font-bold text-[#2563EB] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-50"
                    >
                      <PenTool className="h-4 w-4" />
                      <span>Draw Signature</span>
                    </button>
                  </div>

                  <p className="mt-3.5 text-xs text-muted">
                    Supports: JPG, PNG, WebP &bull; 10 KB / 20 KB / 50 KB Targets &bull; 100% Browser-Side
                  </p>
                </div>

                <div className="hidden items-center justify-center lg:flex">
                  <div className="flex flex-col items-center gap-3">
                    <span className="w-[104px] rounded-xl bg-blue-100 py-2 text-center text-xs font-extrabold tracking-wide text-blue-700 shadow-sm">
                      140&times;60 PX
                    </span>
                    <span className="w-[104px] rounded-xl bg-emerald-100 py-2 text-center text-xs font-extrabold tracking-wide text-emerald-700 shadow-sm">
                      10–20 KB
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
            { icon: SlidersHorizontal, title: 'Exact Dimensions', desc: '140×60, 300×100 & custom px' },
            { icon: CheckCircle2, title: 'Custom KB Optimization', desc: '10 KB, 20 KB, 50 KB targets' },
            { icon: Sparkles, title: 'Background Cleaning', desc: 'Remove paper shadows cleanly' },
            { icon: ShieldCheck, title: 'Privacy First', desc: '100% browser-side processing' },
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

      {/* 3. FAQ Accordion */}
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

      {/* 4. Related Tools */}
      <section className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-[28px] dark:text-white">
              Related <span className="text-[#2563EB]">Image Tools</span>
            </h2>
            <p className="mt-1 text-sm text-muted">
              Explore more tools for exam forms and documents.
            </p>
          </div>
          <Link
            href="/categories/image-tools"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB]/40 bg-white px-5 py-2.5 text-xs font-bold text-[#2563EB] shadow-xs transition-colors hover:bg-[#F4F8FF] dark:bg-slate-900"
          >
            <span>View All Image Tools</span>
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
