'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  ShieldCheck,
  UserCheck,
  ChevronDown,
  ArrowRight,
  Zap,
  QrCode,
  Palette,
  Download,
} from 'lucide-react';
import { QrCodeGeneratorTool } from '@/components/tools/QrCodeGeneratorTool';

const FAQS = [
  {
    q: 'Do static QR codes created here expire?',
    a: 'No. Static QR codes encode your URL, UPI ID, Wi-Fi, or text directly inside the QR pattern, so they never expire and require no subscription.',
  },
  {
    q: 'How do I create a UPI Payment QR Code?',
    a: 'Select UPI Payment in the left panel, enter your UPI ID (e.g. name@okaxis), payee name, and optional amount, then download your QR code as PNG, JPG, SVG, or PDF.',
  },
  {
    q: 'Can I add my brand logo to the QR code?',
    a: 'Yes. Open the Logo tab, upload your PNG/JPG/SVG logo, and adjust its size. High error correction (H) is automatically applied so the QR code remains scannable.',
  },
  {
    q: 'Which export formats are supported?',
    a: 'You can download high-resolution PNG and JPG (up to 2048×2048 px), genuine vector SVG, and print-ready PDF.',
  },
  {
    q: 'Are my Wi-Fi passwords or UPI details stored?',
    a: 'No. All QR code generation happens locally inside your browser. Your data is never sent to or stored on our servers.',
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

export function QrCodeLanding() {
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
      {/* 1. Dark Navy-to-Electric-Blue Hero */}
      <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] -mt-14 w-screen overflow-hidden bg-gradient-to-br from-[#101c50] via-[#0750bc] to-[#0870fd] py-8 text-white shadow-lg sm:-mt-16 sm:py-10 lg:min-h-[320px]">
        <div aria-hidden="true" className="pointer-events-none absolute right-10 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[#00c7fc]/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -left-24 h-28 w-1/2 rotate-12 rounded-t-[50%] bg-gradient-to-r from-[#7c44ef] to-[#a777fc] opacity-60" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 left-1/3 h-28 w-3/4 -rotate-6 rounded-t-[50%] bg-gradient-to-r from-[#0170ff] to-[#0fe1fc] opacity-60" />

        <div className="relative z-10 mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-7">
            <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs font-medium text-blue-200">
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
              <span>&rsaquo;</span>
              <Link href="/tools" className="transition-colors hover:text-white">
                All Tools
              </Link>
              <span>&rsaquo;</span>
              <span className="text-white">QR Code Generator</span>
            </nav>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyan-100 backdrop-blur-sm">
              Free Online Studio
            </span>

            <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
              <span className="bg-gradient-to-r from-[#20d8ee] to-[#7dd3fc] bg-clip-text text-transparent">
                QR Code
              </span>{' '}
              Generator
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-blue-100 sm:text-lg">
              Create professional, customizable QR codes for websites, UPI payments, Wi-Fi,
              business cards and more. Add your brand logo and download instantly.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                <Zap className="h-3.5 w-3.5 text-cyan-300" />
                Instant Generation
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                <Palette className="h-3.5 w-3.5 text-emerald-300" />
                Custom Logos &amp; Frames
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/40 bg-white/10 px-3.5 py-1.5 text-white backdrop-blur-sm">
                <UserCheck className="h-3.5 w-3.5 text-cyan-300" />
                No Sign-up
              </span>
            </div>
          </div>

          <div className="hidden justify-end lg:col-span-5 lg:flex">
            <div className="flex items-center gap-4 rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
              <div className="rounded-2xl bg-white p-4 shadow-xl">
                <QrCode className="h-28 w-28 text-[#0F172A]" strokeWidth={1.5} />
              </div>
              <div className="space-y-2 text-xs font-semibold text-blue-100">
                <p className="text-sm font-bold text-white">PNG &bull; JPG &bull; SVG &bull; PDF</p>
                <p>&#10003; UPI Payment QR</p>
                <p>&#10003; Wi-Fi &amp; WhatsApp QR</p>
                <p>&#10003; vCard Business Card</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive 3-Panel QR Code Studio */}
      <QrCodeGeneratorTool />

      {/* 3. Key Features Row */}
      <section className="mx-auto max-w-[1440px] bg-white py-4 dark:bg-slate-950">
        <div className="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-4">
          {[
            { icon: Zap, title: 'Instant QR Generation', desc: 'Live preview as you type' },
            { icon: Palette, title: 'Custom Branding', desc: 'Colors, templates, logos & frames' },
            { icon: QrCode, title: '8+ QR Types', desc: 'URL, UPI, Wi-Fi, WhatsApp, vCard' },
            { icon: ShieldCheck, title: 'Privacy First', desc: '100% client-side static QR codes' },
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
              Related <span className="text-[#2563EB]">Online Tools</span>
            </h2>
            <p className="mt-1 text-sm text-muted">
              Explore more image and document utilities.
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
