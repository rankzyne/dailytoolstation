'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, ChevronUp } from 'lucide-react';
import { TOOL_CATEGORIES } from '@/data/tools';

const POPULAR_LINKS = [
  { name: 'Image Compressor', href: '/tools/image-compressor' },
  { name: 'Image Resizer', href: '/tools/image-resizer' },
  { name: 'Background Remover', href: '/tools/background-remover' },
  { name: 'Merge PDF', href: '/tools/merge-pdf' },
  { name: 'QR Code Generator', href: '/tools/qr-code-generator' },
];

const PLATFORM_LINKS = [
  { name: 'About Us', href: '/about' },
  { name: 'FAQ & Help', href: '/#faq' },
  { name: 'Contact Us', href: '/contact' },
  { name: 'Privacy Policy', href: '/privacy-policy' },
  { name: 'Terms & Conditions', href: '/terms-and-conditions' },
  { name: 'Disclaimer', href: '/disclaimer' },
  { name: 'Cookie Policy', href: '/cookie-policy' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const pathname = usePathname();

  const handleBackToTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const linkClass = (href: string) => {
    const isActive = pathname === href;
    return `relative inline-block py-0.5 text-[14.5px] transition-colors duration-200 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-[#22D3EE] after:transition-all after:duration-200 motion-reduce:after:transition-none ${
      isActive
        ? 'font-semibold text-[#22D3EE] after:w-full'
        : 'text-slate-300 after:w-0 hover:text-[#22D3EE] hover:after:w-full'
    }`;
  };

  return (
    <footer className="relative overflow-hidden bg-[#07152E] text-slate-300">
      {/* Thin electric-blue to cyan gradient top border */}
      <div
        aria-hidden="true"
        className="h-[2px] w-full bg-gradient-to-r from-[#2563EB] via-[#22D3EE] to-[#2563EB]"
      />

      {/* Subtle blue gradient glow in top-right corner */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#2563EB]/20 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-10">
          {/* Column 1: Brand Information */}
          <div className="col-span-2 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center rounded-xl bg-white/95 px-3.5 py-2 shadow-sm transition-transform duration-200 hover:scale-[1.02] motion-reduce:transition-none"
            >
              <Image
                src="/images/DailyToolStation Logo Banner.png"
                alt="DailyToolStation Logo"
                width={260}
                height={60}
                className="h-12 w-auto object-contain sm:h-14"
              />
            </Link>

            <p className="mt-4 text-sm font-semibold text-white">
              All Your Everyday Tools. One Destination.
            </p>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-300">
              Free, fast and easy-to-use online tools for work, study and business.
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/50 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Free &amp; Privacy-First</span>
            </div>
          </div>

          {/* Column 2: Popular Tools */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="font-heading text-lg font-bold text-white">Popular Tools</h3>
            <ul className="mt-4 space-y-2.5">
              {POPULAR_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass(item.href)}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Tool Categories */}
          <div className="col-span-1 lg:col-span-3">
            <h3 className="font-heading text-lg font-bold text-white">Tool Categories</h3>
            <ul className="mt-4 space-y-2.5">
              {TOOL_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link href={cat.href} className={linkClass(cat.href)}>
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Platform */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-2">
            <h3 className="font-heading text-lg font-bold text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass(item.href)}>
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {currentYear} DailyToolStation. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <span>Developed by Vikas</span>
            <button
              type="button"
              onClick={handleBackToTop}
              aria-label="Back to top"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#22D3EE]/70 text-[#22D3EE] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#22D3EE]/15 hover:shadow-[0_0_14px_rgba(34,211,238,0.4)] motion-reduce:transition-none"
            >
              <ChevronUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
