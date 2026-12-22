'use client';

import React, { useState } from 'react';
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
  Gauge,
  Layers,
  Image as ImageIcon,
} from 'lucide-react';
import { ImageCompressorTool } from '@/components/tools/ImageCompressorTool';

const STEPS = [
  {
    step: '1',
    title: 'Upload Your Images',
    image: '/images/tools/image-compressor/hero-coastal.jpg',
  },
  {
    step: '2',
    title: 'Adjust Compression',
    image: '/images/tools/image-compressor/quality-macro.jpg',
  },
  {
    step: '3',
    title: 'Download Images',
    image: '/images/tools/image-compressor/ecommerce-product.jpg',
  },
];

const FAQS = [
  {
    q: 'What is an image compressor?',
    a: 'An image compressor reduces the file size of a photograph or graphic by optimizing how color and detail data are stored, making it faster to upload and share.',
  },
  {
    q: 'How can I compress an image to 100KB?',
    a: 'Upload your image, switch to Target Size (KB) mode, and click the 100KB preset. The tool automatically finds the best quality that fits under 100KB.',
  },
  {
    q: 'Does image compression reduce quality?',
    a: 'Moderate compression (70%–85% quality) removes redundant data that is nearly invisible to the human eye, keeping your image sharp.',
  },
  {
    q: 'Which image formats are supported?',
    a: 'You can upload JPG, JPEG, PNG, and WebP images, and export in JPG, WebP, or PNG.',
  },
  {
    q: 'Can I compress multiple images at once?',
    a: 'Yes. Select or drag multiple images together, then download them individually or as a single ZIP archive.',
  },
  {
    q: 'Are my images uploaded to a server?',
    a: 'No. All compression runs 100% locally inside your web browser. Your files never leave your device.',
  },
];

const RELATED_TOOLS = [
  {
    id: 'image-resizer',
    name: 'Image Resizer',
    desc: 'Resize by pixels or social presets.',
    image: '/images/tools/image-compressor/website-laptop.jpg',
  },
  {
    id: 'background-remover',
    name: 'AI Background Remover',
    desc: 'Remove backgrounds with AI.',
    image: '/images/tools/image-compressor/target-kb-portrait.jpg',
  },
  {
    id: 'image-converter',
    name: 'Image Converter',
    desc: 'Convert JPG, PNG, and WebP.',
    image: '/images/tools/image-compressor/quality-macro.jpg',
  },
  {
    id: 'passport-photo-maker',
    name: 'Passport Photo Maker',
    desc: 'Create compliant ID photos.',
    image: '/images/tools/image-compressor/social-phone.jpg',
  },
];

export function ImageCompressorLanding() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-[1400px] space-y-12 pb-10">
      {/* 1. Hero + Single Functional Upload Area */}
      <ImageCompressorTool
        customEmptyState={(openFilePicker, handleDrop) => (
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#F4F8FF] via-white to-[#EFF5FF] px-6 pt-8 pb-12 sm:px-10 sm:pt-10 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900">
            {/* Top Row: Left Heading (5 cols) & Right Photographic Comparison (7 cols) */}
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:bg-blue-950/60 dark:text-blue-400">
                  <Zap className="h-3.5 w-3.5 fill-current" />
                  FREE ONLINE TOOL
                </span>

                <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[54px] lg:leading-[1.08] dark:text-white">
                  Image <span className="text-[#2563EB]">Compressor</span>
                </h1>

                <p className="mt-3 text-base leading-relaxed text-[#475569] dark:text-slate-300">
                  Reduce image file size in seconds. Compress JPG, PNG, and WebP
                  images for free while preserving excellent visual quality.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                    100% Free
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <UserCheck className="h-3.5 w-3.5 text-[#2563EB]" />
                    No Sign-up
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] shadow-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
                    Private &amp; Secure
                  </span>
                </div>
              </div>

              {/* Right: Larger Original vs Compressed Real Photograph */}
              <div className="relative flex items-center justify-center gap-3 lg:col-span-7">
                <div className="relative w-1/2 -rotate-2 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl dark:border-slate-800">
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-slate-900/85 px-3 py-1 text-xs font-bold text-white">
                    Original
                  </span>
                  <Image
                    src="/images/tools/image-compressor/hero-coastal.jpg"
                    alt="Original coastal landscape photograph"
                    width={520}
                    height={390}
                    priority
                    className="aspect-[4/3] h-auto w-full object-cover"
                  />
                  <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0F172A] shadow">
                    2.4 MB
                  </span>
                </div>

                <div className="z-20 -mx-5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-white bg-[#2563EB] text-white shadow-md">
                  <ArrowRight className="h-5 w-5" />
                </div>

                <div className="relative w-1/2 rotate-1 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-xl dark:border-slate-800">
                  <span className="absolute left-3 top-3 z-10 rounded-full bg-[#2563EB] px-3 py-1 text-xs font-bold text-white">
                    Compressed
                  </span>
                  <Image
                    src="/images/tools/image-compressor/hero-coastal.jpg"
                    alt="Compressed coastal landscape photograph"
                    width={520}
                    height={390}
                    priority
                    className="aspect-[4/3] h-auto w-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-1">
                    <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0F172A] shadow">
                      184 KB
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-700 shadow">
                      92% Smaller
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Centered Drag-and-Drop Upload Box (~75% width) */}
            <div className="relative z-10 mt-10 flex items-center justify-center gap-8">
              {/* Left Decorative Stacked Photos (Desktop) */}
              <div className="hidden w-28 shrink-0 lg:block">
                <div className="relative h-24 w-24">
                  <div className="absolute inset-0 -rotate-6 overflow-hidden rounded-xl border-2 border-white shadow-md">
                    <Image
                      src="/images/tools/image-compressor/quality-macro.jpg"
                      alt=""
                      width={120}
                      height={120}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="absolute inset-0 translate-x-3 translate-y-2 rotate-6 overflow-hidden rounded-xl border-2 border-white shadow-md">
                    <Image
                      src="/images/tools/image-compressor/ecommerce-product.jpg"
                      alt=""
                      width={120}
                      height={120}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                className="w-full max-w-4xl rounded-3xl border-2 border-dashed border-blue-300 bg-[#F8FBFF] px-6 py-10 text-center shadow-sm transition-colors hover:border-[#2563EB] dark:border-blue-800 dark:bg-slate-900"
              >
                <CloudUpload className="mx-auto h-12 w-12 text-[#2563EB]" />
                <h2 className="mt-3 font-heading text-2xl font-bold text-[#0F172A] sm:text-[26px] dark:text-white">
                  Drag &amp; drop your images here
                </h2>
                <p className="mt-1 text-sm text-muted">
                  or{' '}
                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="font-semibold text-[#2563EB] underline underline-offset-2 hover:text-primary-hover"
                  >
                    browse to upload
                  </button>
                </p>

                <button
                  type="button"
                  onClick={openFilePicker}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-8 py-3.5 text-base font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
                >
                  <Upload className="h-4 w-4" />
                  <span>Upload Your Images</span>
                </button>

                <p className="mt-3 text-xs text-muted">
                  Supports JPG, PNG, WebP &bull; Single &amp; Batch Upload &bull; Max 40 MB per file
                </p>
              </div>

              {/* Right Decorative Speed & Format Badges (Desktop) */}
              <div className="hidden shrink-0 flex-col items-center gap-2 lg:flex">
                <Gauge className="h-11 w-11 text-[#2563EB]" />
                <div className="flex gap-1.5">
                  <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-700">
                    JPG
                  </span>
                  <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    PNG
                  </span>
                  <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                    WebP
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom 3-Feature Strip */}
            <div className="relative z-10 mt-8 grid grid-cols-1 gap-4 border-t border-blue-100/80 pt-6 sm:grid-cols-3 dark:border-slate-800">
              <div className="flex items-center justify-center gap-3">
                <ImageIcon className="h-5 w-5 text-[#2563EB]" />
                <div>
                  <p className="text-sm font-bold text-[#0F172A] dark:text-white">Smaller File Size</p>
                  <p className="text-xs text-muted">Save storage &amp; upload time</p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-3">
                <Zap className="h-5 w-5 text-[#2563EB]" />
                <div>
                  <p className="text-sm font-bold text-[#0F172A] dark:text-white">Maintain Quality</p>
                  <p className="text-xs text-muted">Keep your images clear &amp; sharp</p>
                </div>
              </div>
              <div className="flex items-center justify-center gap-3">
                <Layers className="h-5 w-5 text-[#2563EB]" />
                <div>
                  <p className="text-sm font-bold text-[#0F172A] dark:text-white">Multiple Images</p>
                  <p className="text-xs text-muted">Compress many images at once</p>
                </div>
              </div>
            </div>
          </div>
        )}
      />

      {/* 2. Compact 3-Step Visual Guide */}
      <section>
        <h2 className="text-center font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
          How to Compress Images
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.step} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
              <Image
                src={s.image}
                alt={s.title}
                width={80}
                height={80}
                className="h-16 w-16 shrink-0 rounded-xl object-cover"
              />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  Step {s.step}
                </span>
                <h3 className="font-heading text-base font-bold text-[#0F172A] dark:text-white">
                  {s.title}
                </h3>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Balanced 2-Column FAQ Layout */}
      <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-sm leading-relaxed text-muted">
            Everything you need to know about compressing JPG, PNG, and WebP
            images locally in your browser.
          </p>
          <div className="overflow-hidden rounded-2xl shadow-sm">
            <Image
              src="/images/tools/image-compressor/website-laptop.jpg"
              alt="Laptop running DailyToolStation image compressor"
              width={600}
              height={400}
              className="h-auto w-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-3 lg:col-span-7">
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
                  className="flex w-full items-center justify-between px-5 py-4 text-left font-heading text-sm font-bold text-[#0F172A] dark:text-white"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180 text-primary' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-3.5 text-sm leading-relaxed text-body dark:border-slate-800 dark:text-slate-300">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Single Related Image Tools Row */}
      <section>
        <h2 className="font-heading text-xl font-extrabold text-[#0F172A] dark:text-white">
          Related Image Tools
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RELATED_TOOLS.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.id}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-primary/40 dark:border-slate-800 dark:bg-slate-900"
            >
              <Image
                src={tool.image}
                alt={tool.name}
                width={400}
                height={240}
                className="aspect-[16/10] h-auto w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="p-4">
                <h3 className="font-heading text-sm font-bold text-[#0F172A] group-hover:text-primary dark:text-white">
                  {tool.name}
                </h3>
                <p className="mt-1 text-xs text-muted">{tool.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
