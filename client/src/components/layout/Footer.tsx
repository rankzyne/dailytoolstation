import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { TOOL_CATEGORIES } from '@/data/tools';

const POPULAR_LINKS = [
  { name: 'Image Compressor', href: '/tools/image-compressor' },
  { name: 'Image Resizer', href: '/tools/image-resizer' },
  { name: 'Background Remover', href: '/tools/background-remover' },
  { name: 'Merge PDF', href: '/tools/merge-pdf' },
  { name: 'QR Code Generator', href: '/tools/qr-code-generator' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200/80 bg-gradient-to-b from-[#F8FAFF] to-white dark:border-slate-800 dark:from-slate-950 dark:to-slate-950">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/DailyToolStation Logo Banner.png"
                alt="DailyToolStation Logo"
                width={240}
                height={56}
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-muted dark:text-slate-400">
              All Your Everyday Tools. One Destination. A free, fast, and
              easy-to-use collection of online tools for your daily work,
              study, and business needs.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>100% Free &amp; Privacy-First</span>
            </div>
          </div>

          {/* Popular Tools */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#0B1120] dark:text-white">
              Popular Tools
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted dark:text-slate-400">
              {POPULAR_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-primary dark:hover:text-blue-400"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#0B1120] dark:text-white">
              Tool Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted dark:text-slate-400">
              {TOOL_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <a
                    href={cat.href}
                    className="transition-colors hover:text-primary dark:hover:text-blue-400"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform & Legal */}
          <div className="lg:col-span-2">
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#0B1120] dark:text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted dark:text-slate-400">
              <li>
                <Link href="/about" className="transition-colors hover:text-primary">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="transition-colors hover:text-primary">
                  FAQ &amp; Help
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-primary">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="transition-colors hover:text-primary">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="transition-colors hover:text-primary">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="transition-colors hover:text-primary">
                  Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="transition-colors hover:text-primary">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200/80 pt-6 text-xs text-muted sm:flex-row dark:border-slate-800 dark:text-slate-500">
          <p>&copy; {currentYear} DailyToolStation. All rights reserved.</p>
          <p>Developed by Vikas</p>
        </div>
      </div>
    </footer>
  );
}
