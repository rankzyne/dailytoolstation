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
  Download,
  Printer,
  Globe2,
  Sparkles,
  ScanFace,
  Camera,
} from 'lucide-react';
import { PassportPhotoMakerTool } from '@/components/tools/PassportPhotoMakerTool';

const FAQS = [
  {
    q: 'How do I create a passport-size photo?',
    a: 'Upload a front-facing portrait photo, select your country and document preset, align your face inside the guides, and download the single photo or printable sheet.',
  },
  {
    q: 'Can I change the photo background?',
    a: 'Yes. Click AI Remove BG in the studio to isolate the subject and switch to a clean white, light grey, or light blue background.',
  },
  {
    q: 'Which countries are supported?',
    a: 'Presets are included for the United States (2×2 in), India, United Kingdom, Australia, EU/Germany/France, Singapore, Japan, UAE (35×45 mm), and Canada (50×70 mm).',
  },
  {
    q: 'Can I print 4, 6, or 8 photo copies on one sheet?',
    a: 'Yes. Switch to Print Sheet mode in the studio, pick 4×6 in or A4 paper, choose 2, 4, 6, or 8 copies, and download as a ready-to-print JPG or PDF.',
  },
  {
    q: 'Are the photos guaranteed to be accepted?',
    a: 'No tool can guarantee official acceptance. Always verify lighting, expression, and background rules with the relevant issuing authority.',
  },
  {
    q: 'Are my photographs stored?',
    a: 'No. Cropping, alignment, and print-sheet generation run locally in your browser. If you use AI Remove BG, the image is processed transiently without permanent storage.',
  },
];

const RELATED_TOOLS = [
  { id: 'passport-photo-maker', name: 'Passport Photo Maker', active: true },
  { id: 'image-resizer', name: 'Image Resizer', active: false },
  { id: 'background-remover', name: 'Background Remover', active: false },
  { id: 'image-compressor', name: 'Image Compressor', active: false },
  { id: 'image-converter', name: 'Image Converter', active: false },
  { id: 'signature-resizer', name: 'Signature Resizer', active: false },
  { id: 'image-to-pdf', name: 'Image to PDF', active: false },
  { id: 'pdf-to-image', name: 'PDF to Image', active: false },
];

export function PassportPhotoLanding() {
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
      <PassportPhotoMakerTool
        customEmptyState={(openFilePicker, handleDrop, openCamera) => (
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
                    <Link href="/categories/image-tools" className="transition-colors hover:text-white">
                      Image Tools
                    </Link>
                    <span>&rsaquo;</span>
                    <span className="text-white">Passport Photo Maker</span>
                  </nav>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-100 backdrop-blur-sm">
                    Free Online Tool
                  </span>

                  <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
                    Passport{' '}
                    <span className="relative inline-block bg-gradient-to-r from-[#20d8ee] to-[#7dd3fc] bg-clip-text text-transparent">
                      Photo Maker
                    </span>
                  </h1>

                  <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
                    Create passport, visa and ID photos with adjustable dimensions, background
                    editing and printable photo layouts.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <Globe2 className="h-3.5 w-3.5 text-cyan-300" />
                      Country Presets
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <Printer className="h-3.5 w-3.5 text-emerald-300" />
                      Print-Ready Export
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
                      No Sign-up
                    </span>
                  </div>
                </div>

                {/* Right: Passport Photo Visual */}
                <div className="flex justify-center lg:col-span-6 lg:justify-end">
                  <div className="relative flex w-full max-w-[460px] select-none items-center justify-center gap-4 py-4">
                    <div className="relative w-[46%] -rotate-3 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                      <div className="aspect-[3/4] w-full overflow-hidden">
                        <Image
                          src="/images/tools/image-compressor/target-kb-portrait.jpg"
                          alt="Original portrait"
                          width={240}
                          height={320}
                          priority
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0F172A]">
                        Original
                      </span>
                    </div>

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#28EEFB] to-[#0CB7DF] text-white shadow-lg ring-2 ring-white/80">
                      <ArrowRight className="h-5 w-5 stroke-[2.75]" />
                    </div>

                    <div className="relative mt-4 w-[42%] rotate-3 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                      <div className="aspect-[35/45] w-full overflow-hidden">
                        <Image
                          src="/images/tools/image-compressor/passport-photo-maker.webp"
                          alt="Passport size photo"
                          width={220}
                          height={280}
                          priority
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="absolute bottom-2 right-2 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                        35&times;45 mm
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
                      src="/images/tools/image-compressor/passport-photo-maker.webp"
                      alt="Passport photo"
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
                    Drag &amp; drop your portrait photo here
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
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-7 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/30"
                    >
                      <Upload className="h-4 w-4" />
                      <span>Upload Portrait Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={openCamera}
                      className="inline-flex items-center gap-2 rounded-full border border-[#2563EB]/40 bg-white px-6 py-3 text-sm font-bold text-[#2563EB] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-50"
                    >
                      <Camera className="h-4 w-4" />
                      <span>Take Live Photo</span>
                    </button>
                  </div>

                  <p className="mt-3.5 text-xs text-muted">
                    Supports: JPG, PNG, WebP &bull; 300 DPI Print Sheets &bull; No Sign-up
                  </p>
                </div>

                <div className="hidden items-center justify-center lg:flex">
                  <div className="flex flex-col items-center gap-3">
                    <span className="w-[104px] rounded-xl bg-blue-100 py-2 text-center text-xs font-extrabold tracking-wide text-blue-700 shadow-sm">
                      2&times;2 IN
                    </span>
                    <span className="w-[104px] rounded-xl bg-emerald-100 py-2 text-center text-xs font-extrabold tracking-wide text-emerald-700 shadow-sm">
                      35&times;45 MM
                    </span>
                    <span className="w-[104px] rounded-xl bg-rose-100 py-2 text-center text-xs font-extrabold tracking-wide text-rose-700 shadow-sm">
                      PRINT PDF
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
            { icon: Globe2, title: 'Country-Specific Sizes', desc: 'US, India, UK, EU, Canada & more' },
            { icon: Sparkles, title: 'Background Editing', desc: 'White, grey, or light blue' },
            { icon: ScanFace, title: 'Precise Face Alignment', desc: 'Oval & eye-level guides' },
            { icon: Printer, title: 'Print-Ready Photos', desc: '4×6 in & A4 multi-copy sheets' },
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

      {/* 3. How to Create & Why Use */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl bg-[#F4F8FF] p-6 sm:p-8 lg:col-span-6 dark:bg-slate-900">
          <h2 className="font-heading text-xl font-extrabold text-[#0F172A] sm:text-2xl dark:text-white">
            How to <span className="text-[#2563EB]">Create a Passport Photo?</span>
          </h2>
          <p className="mt-1 text-xs text-muted">
            Prepare compliant-sized ID photos in three simple steps.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { step: 1, icon: CloudUpload, title: 'Upload Photo', desc: 'Select a clear front-facing portrait' },
              { step: 2, icon: ScanFace, title: 'Align & Size', desc: 'Pick country size & adjust zoom' },
              { step: 3, icon: Download, title: 'Download or Print', desc: 'Save single photo or print sheet' },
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
            Why Use Our Passport Photo Maker?
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-blue-100">
            {[
              '300 DPI dimensions for US, India, UK, Canada, EU & more',
              'Interactive face alignment guides & straighten control',
              'Optional AI background replacement to white or light grey',
              '4×6 in and A4 printable sheets with 2, 4, 6, or 8 copies',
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
              Related <span className="text-[#2563EB]">Image Tools</span>
            </h2>
            <p className="mt-1 text-sm text-muted">
              Explore more image editing and document tools.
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
