'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import {
  ShieldCheck,
  UserCheck,
  ChevronDown,
  Upload,
  ArrowRight,
  Zap,
  CloudUpload,
  Sparkles,
  Brush,
} from 'lucide-react';

const WatermarkRemoverStudio = dynamic(
  () => import('./watermark-remover/WatermarkRemoverStudio').then((m) => m.WatermarkRemoverStudio),
  { ssr: false }
);

const FAQS = [
  {
    q: 'What does the Watermark Remover do?',
    a: 'It uses boundary-diffusion image inpainting to reconstruct selected regions—such as timestamps, text overlays, or small unwanted objects—using surrounding pixels.',
  },
  {
    q: 'Which image formats are supported?',
    a: 'You can upload JPG, JPEG, PNG, and WebP images and export the restored result as PNG, JPG, or WebP.',
  },
  {
    q: 'Are my images uploaded to a server?',
    a: 'No. All selection and inpainting run locally inside your browser. Your photos are never uploaded or stored.',
  },
  {
    q: 'Should I only edit images I own or am authorized to modify?',
    a: 'Yes. Please use this tool only on photographs and graphics that you own or have permission to edit.',
  },
];

const RELATED_TOOLS = [
  { id: 'image-compressor', name: 'Image Compressor', active: false },
  { id: 'image-resizer', name: 'Image Resizer', active: false },
  { id: 'background-remover', name: 'Background Remover', active: false },
  { id: 'image-converter', name: 'Image Converter', active: false },
  { id: 'image-to-pdf', name: 'Image to PDF', active: false },
  { id: 'pdf-to-image', name: 'PDF to Image', active: false },
  { id: 'passport-photo-maker', name: 'Passport Photo Maker', active: false },
  { id: 'signature-resizer', name: 'Signature Resizer', active: false },
];

export function WatermarkRemoverLanding() {
  const [file, setFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const prev = document.documentElement.style.overflowX;
    document.documentElement.style.overflowX = 'clip';
    return () => {
      document.documentElement.style.overflowX = prev;
    };
  }, []);

  const handleSelected = (list: FileList | null) => {
    setErrorMsg('');
    const f = list?.[0];
    if (!f || !f.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    setFile(f);
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-10 pb-12">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          handleSelected(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
      />

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {!file ? (
        <div className="space-y-6">
          {/* Hero */}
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
                  <span className="text-white">Watermark Remover</span>
                </nav>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-100 backdrop-blur-sm">
                  Free Online Tool
                </span>

                <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
                  AI{' '}
                  <span className="bg-gradient-to-r from-[#20d8ee] to-[#7dd3fc] bg-clip-text text-transparent">
                    Watermark
                  </span>{' '}
                  Remover
                </h1>

                <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
                  Remove unwanted watermarks, text, logos and objects from authorized images with
                  smart selection tools and image restoration.
                </p>

                <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                    Smart Object Removal
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                    <Brush className="h-3.5 w-3.5 text-emerald-300" />
                    Precise Selection
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                    <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
                    No Sign-up
                  </span>
                </div>
              </div>

              <div className="flex justify-center lg:col-span-6 lg:justify-end">
                <div className="relative flex w-full max-w-[460px] select-none items-center justify-center gap-4 py-4">
                  <div className="relative w-[48%] -rotate-3 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src="/images/tools/image-compressor/hero-original.png"
                        alt="Before watermark removal"
                        width={260}
                        height={195}
                        priority
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-extrabold text-[#0F172A]">
                      Before
                    </span>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#28EEFB] to-[#0CB7DF] text-white shadow-lg ring-2 ring-white/80">
                    <ArrowRight className="h-5 w-5 stroke-[2.75]" />
                  </div>
                  <div className="relative mt-4 w-[48%] rotate-3 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-2xl">
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src="/images/tools/image-compressor/hero-compressed.webp"
                        alt="After watermark removal"
                        width={260}
                        height={195}
                        priority
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <span className="absolute bottom-2 right-2 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700">
                      Restored
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3-Column Upload Section */}
          <div className="mx-auto max-w-[1440px]">
            <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[18%_64%_18%] lg:gap-0">
              <div className="hidden items-center justify-center lg:flex">
                <div className="overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg">
                  <Image
                    src="/images/tools/image-compressor/quality-macro.jpg"
                    alt="Photo restoration"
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
                  e.preventDefault();
                  setIsDragging(false);
                  handleSelected(e.dataTransfer.files);
                }}
                className={`flex min-h-[260px] w-full flex-col items-center justify-center rounded-[24px] border-2 border-dashed px-6 py-7 text-center transition-all duration-200 ${
                  isDragging
                    ? 'scale-[1.01] border-[#2563EB] bg-blue-50/90 shadow-md dark:bg-slate-800'
                    : 'border-[#3B82F6]/70 bg-gradient-to-b from-[#F4F8FF] to-[#EBF2FF] shadow-xs hover:border-[#2563EB] dark:border-blue-800 dark:from-slate-900 dark:to-slate-900'
                }`}
              >
                <CloudUpload className="h-12 w-12 text-[#2563EB]" />
                <h2 className="mt-2.5 font-heading text-xl font-bold text-[#0F172A] sm:text-2xl dark:text-white">
                  Drag &amp; drop your image here
                </h2>
                <p className="mt-1 text-sm text-muted">
                  or{' '}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-semibold text-[#2563EB] underline underline-offset-2 hover:text-[#1D4ED8]"
                  >
                    browse files
                  </button>
                </p>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-8 py-3 text-sm font-bold text-white shadow-md shadow-blue-500/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <Upload className="h-4 w-4" />
                  <span>Upload Image</span>
                </button>

                <p className="mt-3.5 text-xs text-muted">
                  Supports: JPG, PNG, WebP &bull; Use only on images you own or are authorized to edit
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
      ) : (
        <WatermarkRemoverStudio initialFile={file} onResetAll={() => setFile(null)} />
      )}

      {/* Key Features Row */}
      <section className="mx-auto max-w-[1440px] bg-white py-4 dark:bg-slate-950">
        <div className="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-4">
          {[
            { icon: Brush, title: 'Smart Region Selection', desc: 'Brush & box selection tools' },
            { icon: Sparkles, title: 'Image Restoration', desc: 'Boundary-diffusion inpainting' },
            { icon: Zap, title: 'Before / After Compare', desc: 'Interactive comparison slider' },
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

      {/* FAQ Accordion */}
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

      {/* Related Tools */}
      <section className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-[28px] dark:text-white">
              Related <span className="text-[#2563EB]">Image Tools</span>
            </h2>
            <p className="mt-1 text-sm text-muted">
              Explore more image editing and restoration tools.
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
              className="group flex flex-col overflow-hidden rounded-[16px] border border-slate-200 bg-white p-2.5 text-center text-[#0F172A] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-white"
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
