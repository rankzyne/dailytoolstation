'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  ShieldCheck,
  Zap,
  UserCheck,
  ChevronDown,
  ArrowRight,
  Globe,
  Share2,
  FileCheck2,
  Mail,
  ShoppingBag,
  Lock,
} from 'lucide-react';
import { ImageCompressorTool } from '@/components/tools/ImageCompressorTool';

const TRUST_BADGES = [
  { label: '100% Free', icon: CheckCircle2 },
  { label: 'No Sign-up Required', icon: UserCheck },
  { label: 'Secure Browser-Side Processing', icon: ShieldCheck },
  { label: 'High-Quality Results', icon: Zap },
];

const STEPS = [
  {
    step: 'Step 1',
    title: 'Upload Your Images',
    description:
      'Drag and drop one or multiple JPG, PNG, or WebP images into the upload area above.',
    image: '/images/tools/image-compressor/upload-image.svg',
    alt: 'Upload images into DailyToolStation drag-and-drop interface',
  },
  {
    step: 'Step 2',
    title: 'Adjust Compression',
    description:
      'Use the quality slider or choose a target KB size like 50KB or 100KB with live preview.',
    image: '/images/tools/image-compressor/adjust-compression.svg',
    alt: 'Adjust image compression quality slider and target KB presets',
  },
  {
    step: 'Step 3',
    title: 'Download Your Images',
    description:
      'Download individual compressed images or grab everything at once in a single ZIP file.',
    image: '/images/tools/image-compressor/download-image.svg',
    alt: 'Download compressed image or ZIP archive',
  },
];

const USE_CASES = [
  {
    title: 'Website Optimization',
    desc: 'Speed up page loads and improve Core Web Vitals (LCP) with smaller hero and blog images.',
    icon: Globe,
  },
  {
    title: 'Social Media Posts',
    desc: 'Keep photos crisp while avoiding heavy platform re-compression on Instagram, X, and LinkedIn.',
    icon: Share2,
  },
  {
    title: 'Online Application Forms',
    desc: 'Meet strict 20KB, 50KB, or 100KB upload limits for government, exam, and visa portals.',
    icon: FileCheck2,
  },
  {
    title: 'Email Attachments',
    desc: 'Send high-resolution photos over email without hitting attachment size limits.',
    icon: Mail,
  },
  {
    title: 'E-Commerce Product Photos',
    desc: 'Showcase sharp product galleries that load instantly on mobile shopping connections.',
    icon: ShoppingBag,
  },
];

const RELATED_TOOLS = [
  {
    id: 'image-resizer',
    name: 'Image Resizer',
    desc: 'Resize images by exact pixels, social presets, rotation, and flip.',
  },
  {
    id: 'background-remover',
    name: 'AI Background Remover',
    desc: 'Remove image backgrounds automatically with browser-side AI.',
  },
  {
    id: 'image-converter',
    name: 'Image Converter',
    desc: 'Batch convert between JPG, PNG, and WebP formats.',
  },
  {
    id: 'passport-photo-maker',
    name: 'Passport Photo Maker',
    desc: 'Create compliant passport and visa photos with custom backgrounds.',
  },
  {
    id: 'signature-resizer',
    name: 'Signature Resizer',
    desc: 'Resize and clean digital signatures for exam and job forms.',
  },
];

const FAQS = [
  {
    q: 'What is an image compressor?',
    a: 'An image compressor reduces the file size of a photograph or graphic by optimizing how color and detail data are stored, making it faster to upload, share, and load on websites.',
  },
  {
    q: 'How can I compress an image to 100KB?',
    a: 'Upload your image above, switch to Target Size (KB) mode, click the 100KB preset, and our iterative compression algorithm will automatically find the highest quality that fits under 100KB.',
  },
  {
    q: 'Does image compression reduce quality?',
    a: 'Moderate compression (70%–85% quality) removes redundant data that is nearly invisible to the human eye, keeping your image sharp while cutting file size dramatically.',
  },
  {
    q: 'Which image formats are supported?',
    a: 'You can upload JPG, JPEG, PNG, and WebP images, and export in JPG, WebP, or PNG.',
  },
  {
    q: 'Can I compress multiple images at once?',
    a: 'Yes. Drag and drop multiple images together to compress them in a batch, then download each file individually or all of them together as a ZIP archive.',
  },
  {
    q: 'Is the image compressor free?',
    a: 'Yes, it is 100% free with no sign-up required and no watermarks.',
  },
  {
    q: 'Are my images uploaded to a server?',
    a: 'No. All compression runs 100% locally inside your web browser using the HTML5 Canvas API. Your files never leave your device.',
  },
  {
    q: 'Can I compress images on my mobile phone?',
    a: 'Yes, the tool is fully responsive and works smoothly on iOS Safari, Android Chrome, tablets, and desktop browsers.',
  },
  {
    q: 'What is the difference between lossy and lossless compression?',
    a: 'Lossy compression (like JPG and WebP) achieves much smaller file sizes by discarding imperceptible visual details, while lossless compression (like PNG) preserves every pixel.',
  },
];

export function ImageCompressorLanding() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const toolSectionRef = useRef<HTMLDivElement>(null);

  const scrollToTool = () => {
    toolSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-16 pb-10">
      {/* 1. Hero Section */}
      <section className="rounded-3xl bg-gradient-to-br from-[#F8FAFF] via-[#EFF4FF] to-white p-6 sm:p-10 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-block rounded-full bg-blue-100/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary dark:bg-blue-950/60 dark:text-blue-400">
              FREE ONLINE IMAGE TOOL
            </span>
            <h1 className="mt-3 font-heading text-3xl font-extrabold leading-tight text-[#0F172A] sm:text-4xl lg:text-[42px] dark:text-white">
              Free Online Image Compressor
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#475569] sm:text-lg dark:text-slate-300">
              Reduce image file size while maintaining excellent visual quality.
              Compress JPG, PNG, and WebP images in seconds.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {TRUST_BADGES.map((b) => {
                const Icon = b.icon;
                return (
                  <span
                    key={b.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#16A34A]" />
                    {b.label}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <Image
              src="/images/tools/image-compressor/hero-compression.svg"
              alt="Original 2.4 MB photo compressed to 184 KB (-92%)"
              width={540}
              height={360}
              priority
              className="h-auto w-full max-w-[480px] rounded-2xl shadow-sm"
            />
          </div>
        </div>
      </section>

      {/* 2. Prominent Working Tool Workspace */}
      <section ref={toolSectionRef} id="compressor-workspace" className="scroll-mt-20">
        <ImageCompressorTool />
      </section>

      {/* 3. How to Compress Images Online */}
      <section>
        <div className="text-center">
          <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
            How to Compress Images Online
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Reduce your image file size in three simple steps.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <div
              key={s.step}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
            >
              <Image
                src={s.image}
                alt={s.alt}
                width={420}
                height={260}
                className="h-auto w-full rounded-xl"
              />
              <span className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-primary">
                {s.step}
              </span>
              <h3 className="mt-1 font-heading text-lg font-bold text-[#0F172A] dark:text-white">
                {s.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Smaller Images. Beautiful Quality. */}
      <section className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-slate-200/80 bg-[#F8FAFC] p-6 sm:p-10 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="lg:col-span-6">
          <Image
            src="/images/tools/image-compressor/hero-compression.svg"
            alt="Before and after image compression quality comparison"
            width={540}
            height={360}
            className="h-auto w-full rounded-2xl"
          />
        </div>
        <div className="space-y-4 lg:col-span-6">
          <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
            Smaller Images. Beautiful Quality.
          </h2>
          <p className="text-sm leading-relaxed text-[#475569] sm:text-base dark:text-slate-300">
            Reduce unnecessary image file size while retaining important visual
            details. Optimize your images for websites, online forms, social
            media, email attachments, and everyday sharing.
          </p>
          <ul className="grid grid-cols-1 gap-2 text-sm font-medium text-[#0F172A] sm:grid-cols-2 dark:text-slate-200">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
              Adjustable compression quality
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
              Accurate file size information
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
              Multiple supported formats
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
              Fast browser-side processing
            </li>
          </ul>
          <button
            type="button"
            onClick={scrollToTool}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-hover"
          >
            <span>Compress Images</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 5. Use Cases */}
      <section>
        <div className="text-center">
          <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
            Built for Every Use Case
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Optimize photos for websites, social media, government portals, and e-commerce.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {USE_CASES.map((u) => {
            const Icon = u.icon;
            return (
              <div
                key={u.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-blue text-primary dark:bg-blue-950/60 dark:text-blue-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 font-heading text-sm font-bold text-[#0F172A] dark:text-white">
                  {u.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">{u.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Privacy & Security */}
      <section className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-4 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
            <Lock className="h-3.5 w-3.5" />
            <span>100% Browser-Side Privacy</span>
          </div>
          <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
            Your Images Stay Yours
          </h2>
          <p className="text-sm leading-relaxed text-[#475569] sm:text-base dark:text-slate-300">
            Unlike traditional online compressors that upload your photos to
            remote servers, DailyToolStation processes every image locally
            inside your browser. No server uploads, no account creation, and
            instant results.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          {[
            'No server uploads',
            'No compulsory account',
            'Local Canvas processing',
            'Instant object URL cleanup',
          ].map((item) => (
            <div
              key={item}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs font-bold text-[#0F172A] dark:border-slate-800 dark:bg-slate-800/60 dark:text-white"
            >
              <CheckCircle2 className="mb-2 h-4 w-4 text-[#16A34A]" />
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* 7. Related Tools */}
      <section>
        <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] dark:text-white">
          Related Image Tools
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {RELATED_TOOLS.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.id}`}
              className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-primary/40 dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="font-heading text-sm font-bold text-[#0F172A] group-hover:text-primary dark:text-white">
                {tool.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">{tool.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. FAQs */}
      <section className="mx-auto max-w-3xl">
        <h2 className="text-center font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
          Frequently Asked Questions
        </h2>
        <div className="mt-6 space-y-3">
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

      {/* 9. Final CTA */}
      <section className="rounded-3xl bg-gradient-to-r from-[#EFF4FF] to-[#DBEAFE]/70 p-8 text-center sm:p-12 dark:from-slate-900 dark:to-slate-800">
        <h2 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
          Ready to Make Your Images Smaller?
        </h2>
        <p className="mt-2 text-sm text-[#475569] sm:text-base dark:text-slate-300">
          Compress your images online with DailyToolStation.
        </p>
        <button
          type="button"
          onClick={scrollToTool}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
        >
          <span>Compress Images Now</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </section>
    </div>
  );
}
