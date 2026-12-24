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
  Lock,
  Sparkles,
  Settings,
  Download,
  BarChart3,
  Minimize2,
} from 'lucide-react';
import { ImageCompressorTool } from '@/components/tools/ImageCompressorTool';

const FAQS = [
  {
    q: 'What is an image compressor?',
    a: 'An image compressor reduces the file size of an image by optimizing its data without significantly affecting its visual quality.',
  },
  {
    q: 'How can I compress an image to 100KB?',
    a: 'Upload your image, switch to Target Size (KB) mode in the workspace, and select the 100KB preset.',
  },
  {
    q: 'Does image compression reduce image quality?',
    a: 'Moderate compression (70%–85% quality) removes redundant data that is nearly invisible to the human eye, keeping your image sharp.',
  },
  {
    q: 'Which image formats are supported?',
    a: 'You can upload JPG, PNG, and WebP images, and export in JPG, WebP, or PNG.',
  },
  {
    q: 'Can I compress multiple images at once?',
    a: 'Yes. Select or drag multiple images together, then download them individually or as a single ZIP archive.',
  },
  {
    q: 'How are my uploaded images handled?',
    a: 'All compression runs 100% locally inside your web browser. Your files are never uploaded to or stored on any server.',
  },
];

const RELATED_TOOLS = [
  { id: 'image-compressor', name: 'Image Compressor', active: true },
  { id: 'image-resizer', name: 'Image Resizer', active: false },
  { id: 'background-remover', name: 'Background Remover', active: false },
  { id: 'image-converter', name: 'Image Converter', active: false },
  { id: 'image-to-pdf', name: 'Image to PDF', active: false },
  { id: 'pdf-to-image', name: 'PDF to Image', active: false },
  { id: 'passport-photo-maker', name: 'Passport Photo Maker', active: false },
  { id: 'signature-resizer', name: 'Signature Resizer', active: false },
];

export function ImageCompressorLanding() {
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
      <ImageCompressorTool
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
                  <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs font-medium text-blue-100/90">
                    <Link href="/" className="hover:text-white hover:underline">Home</Link>
                    <span>&rsaquo;</span>
                    <Link href="/categories/image-tools" className="hover:text-white hover:underline">Image Tools</Link>
                    <span>&rsaquo;</span>
                    <span className="text-white">Image Compressor</span>
                  </nav>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-100 backdrop-blur-sm">
                    Free Online Tool
                  </span>

                  <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[58px] lg:leading-[1.1]">
                    Image{' '}
                    <span className="relative inline-block bg-gradient-to-r from-[#20d8ee] to-[#7dd3fc] bg-clip-text text-transparent">
                      Compressor
                      <span aria-hidden="true" className="absolute -bottom-1.5 left-1/2 right-0 h-1.5 rounded-full border-t-4 border-white/90" />
                    </span>
                  </h1>

                  <p className="mt-4 max-w-lg text-base leading-relaxed text-blue-100 sm:text-[18px]">
                    Compress your images while keeping them looking great. Reduce
                    file size, save space and load faster.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <Zap className="h-3.5 w-3.5 text-cyan-300" />
                      Fast &amp; Easy
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
                      Privacy First
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                      <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
                      No Sign-up
                    </span>
                  </div>
                </div>

                {/* Right: Realistic Image Compression Comparison */}
                <div className="flex justify-center lg:col-span-6 lg:justify-end">
                  <div className="relative flex w-full max-w-[500px] select-none items-center justify-center py-4">
                    {/* Green Compression Badge */}
                    <div className="absolute right-2 top-0 z-30 rounded-full bg-gradient-to-r from-[#5FF5B5] to-[#28D59B] px-4 py-1.5 text-xs font-extrabold text-[#083C42] shadow-lg sm:right-4">
                      ↓ 90% Smaller
                    </div>

                    {/* Left Card: Original (3.15 MB) */}
                    <div className="relative z-10 w-[52%] -rotate-3 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <Image
                          src="/images/tools/image-compressor/hero-original.png"
                          alt="Original uncompressed landscape photo (3.15 MB)"
                          width={320}
                          height={240}
                          priority
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0F172A] shadow-md">
                        3.15 MB
                      </span>
                    </div>

                    {/* Curved Turquoise Compression Arrow */}
                    <div className="relative z-20 -mx-4 flex shrink-0 items-center justify-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#28EEFB] to-[#0CB7DF] text-white shadow-lg ring-2 ring-white/80">
                        <ArrowRight className="h-5 w-5 stroke-[2.75]" />
                      </div>
                    </div>

                    {/* Right Card: Compressed (315 KB) */}
                    <div className="relative z-10 mt-5 w-[44%] rotate-3 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <Image
                          src="/images/tools/image-compressor/hero-compressed.webp"
                          alt="Compressed landscape photo (315 KB)"
                          width={260}
                          height={195}
                          priority
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="absolute bottom-2.5 right-2.5 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0F172A] shadow-md">
                        315 KB
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Balanced 3-Column Upload Section */}
            <div className="mx-auto max-w-[1440px]">
              <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[18%_64%_18%] lg:gap-0">
                {/* Left Stacked Photo Cards (18%) */}
                <div className="hidden items-center justify-center lg:flex">
                  <div className="relative h-[160px] w-[195px] select-none">
                    {/* Back Photo Card */}
                    <div className="motion-safe:animate-[pulse_6s_ease-in-out_infinite] absolute left-1 top-2 h-[126px] w-[156px] -rotate-6 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg transition-transform duration-300 hover:-rotate-3">
                      <Image
                        src="/images/tools/image-compressor/quality-macro.jpg"
                        alt="Mountain and nature photography"
                        width={160}
                        height={130}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {/* Front Photo Card */}
                    <div className="absolute bottom-2 right-1 h-[126px] w-[156px] rotate-6 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl transition-transform duration-300 hover:rotate-3">
                      <Image
                        src="/images/tools/image-compressor/hero-coastal.jpg"
                        alt="Coastal landscape photography"
                        width={160}
                        height={130}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    {/* Overlapping Circular Blue Compression Icon */}
                    <div className="absolute -bottom-1 right-0 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-md ring-2 ring-white">
                      <Minimize2 className="h-5 w-5" />
                    </div>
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
                    <span>Upload Images</span>
                  </button>

                  <p className="mt-3.5 text-xs text-muted">
                    Supports: JPG, PNG, WebP &bull; Batch Upload: Yes &bull; Max 40 MB per file
                  </p>
                </div>

                {/* Right-Side Format Badges (18%) */}
                <div className="hidden items-center justify-center lg:flex">
                  <div className="relative flex flex-col items-center gap-3">
                    {/* Decorative Curved Blue Arrow */}
                    <svg
                      viewBox="0 0 48 36"
                      className="absolute -left-11 top-1/2 h-8 w-10 -translate-y-1/2 text-[#3B82F6]"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M42 6C28 4 16 12 8 26M8 26L6 17M8 26L16 24"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="w-[104px] rounded-xl bg-[#F3E8FF] py-2 text-center text-xs font-extrabold tracking-wide text-[#7E22CE] shadow-sm transition-transform duration-200 hover:-translate-y-0.5">
                      JPG
                    </span>
                    <span className="w-[104px] rounded-xl bg-[#DCFCE7] py-2 text-center text-xs font-extrabold tracking-wide text-[#15803D] shadow-sm transition-transform duration-200 hover:-translate-y-0.5">
                      PNG
                    </span>
                    <span className="w-[104px] rounded-xl bg-[#FEF3C7] py-2 text-center text-xs font-extrabold tracking-wide text-[#C2410C] shadow-sm transition-transform duration-200 hover:-translate-y-0.5">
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
            {
              img: '/images/image-compressor/features/instant-compression.webp',
              title: 'Instant Compression',
              desc: 'Reduce image size in seconds',
            },
            {
              img: '/images/image-compressor/features/maintain-quality.webp',
              title: 'Maintain Quality',
              desc: 'Keep your images sharp',
            },
            {
              img: '/images/image-compressor/features/batch-processing.webp',
              title: 'Batch Processing',
              desc: 'Compress multiple images at once',
            },
            {
              img: '/images/image-compressor/features/privacy-first.webp',
              title: 'Privacy First',
              desc: 'Your files are never stored',
            },
          ].map((f) => (
            <div key={f.title} className="group flex items-center gap-[14px]">
              <Image
                src={f.img}
                alt={f.title}
                width={72}
                height={72}
                className="h-12 w-12 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105 sm:h-14 sm:w-14 lg:h-[72px] lg:w-[72px]"
              />
              <div className="min-w-0">
                <h3 className="font-heading text-sm font-bold text-[#0F172A] dark:text-white">
                  {f.title}
                </h3>
                <p className="mt-0.5 text-xs leading-snug text-muted">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. How to Compress & Why Use Our Image Compressor */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl bg-[#F4F8FF] p-6 sm:p-8 lg:col-span-6 dark:bg-slate-900">
          <h2 className="font-heading text-xl font-extrabold text-[#0F172A] sm:text-2xl dark:text-white">
            How to <span className="text-[#2563EB]">Compress an Image?</span>
          </h2>
          <p className="mt-1 text-xs text-muted">
            Follow 3 simple steps and get optimized images instantly.
          </p>

          <div className="relative mt-6 grid grid-cols-3 gap-4 text-center">
            <div aria-hidden="true" className="pointer-events-none absolute left-[18%] right-[18%] top-7 hidden border-t-2 border-dashed border-blue-300 sm:block" />
            {[
              { step: '1', title: 'Upload Image', desc: 'Choose or drag your image(s)', icon: CloudUpload },
              { step: '2', title: 'Compress', desc: 'Adjust quality or target KB', icon: Settings },
              { step: '3', title: 'Download', desc: 'Get your compressed image', icon: Download },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.step} className="flex flex-col items-center">
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#2563EB] shadow-sm dark:bg-slate-800">
                    <Icon className="h-6 w-6" />
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#2563EB] text-[10px] font-bold text-white">
                      {s.step}
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-sm font-bold text-[#0F172A] dark:text-white">
                    {s.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-muted">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] p-6 text-white sm:p-8 lg:col-span-6">
          <h2 className="font-heading text-xl font-extrabold sm:text-2xl">
            Why Use Our Image Compressor?
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-blue-100">
            {[
              'Reduce image size significantly while preserving detail',
              'Adjustable image quality & Target KB presets',
              'Supports JPG, PNG, and WebP formats',
              'Compress multiple images at once with ZIP export',
              'Completely free and easy to use in your browser',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Compression Result Example + FAQs */}
      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="rounded-3xl bg-[#F4F8FF] p-6 lg:col-span-5 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#2563EB]" />
            <h2 className="font-heading text-lg font-extrabold text-[#0F172A] dark:text-white">
              Compression Result (Example)
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
              <span className="absolute left-2 top-2 rounded bg-slate-900/80 px-2 py-0.5 text-[10px] font-bold text-white">
                Original
              </span>
              <Image
                src="/images/tools/image-compressor/hero-coastal.jpg"
                alt="Original example"
                width={300}
                height={200}
                className="aspect-[3/2] h-auto w-full object-cover"
              />
              <span className="block py-1.5 text-center text-xs font-bold text-[#0F172A]">
                2.4 MB
              </span>
            </div>
            <div className="relative overflow-hidden rounded-xl border border-blue-200 bg-white">
              <span className="absolute left-2 top-2 rounded bg-[#2563EB] px-2 py-0.5 text-[10px] font-bold text-white">
                Compressed
              </span>
              <Image
                src="/images/tools/image-compressor/hero-coastal.jpg"
                alt="Compressed example"
                width={300}
                height={200}
                className="aspect-[3/2] h-auto w-full object-cover"
              />
              <span className="block py-1.5 text-center text-xs font-bold text-[#16A34A]">
                184 KB
              </span>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-emerald-100/80 py-2 text-center text-xs font-bold text-emerald-800">
            92% Smaller (Saved 2.2 MB in illustrative test)
          </div>
        </div>

        <div className="space-y-3 lg:col-span-7">
          <h2 className="font-heading text-xl font-extrabold text-[#0F172A] sm:text-2xl dark:text-white">
            Frequently Asked <span className="text-[#2563EB]">Questions</span>
          </h2>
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

      {/* 5. Related Image Tools */}
      <section className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-[28px] dark:text-white">
              Related <span className="text-[#2563EB]">Image Tools</span>
            </h2>
            <p className="mt-1 text-sm text-muted">
              Explore more image editing and conversion tools.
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
