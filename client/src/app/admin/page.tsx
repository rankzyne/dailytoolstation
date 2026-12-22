'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  AlertCircle,
  Clock,
  ExternalLink,
  ShieldCheck,
  Settings,
} from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

type CheckStatus = 'completed' | 'needs_review' | 'pending';

interface ReadinessItem {
  id: string;
  label: string;
  status: CheckStatus;
  href?: string;
}

const INITIAL_CHECKS: ReadinessItem[] = [
  { id: 'privacy', label: 'Privacy Policy', status: 'completed', href: '/privacy-policy' },
  { id: 'terms', label: 'Terms & Conditions', status: 'completed', href: '/terms-and-conditions' },
  { id: 'about', label: 'About Us', status: 'completed', href: '/about' },
  { id: 'contact', label: 'Contact Us', status: 'completed', href: '/contact' },
  { id: 'disclaimer', label: 'Disclaimer', status: 'completed', href: '/disclaimer' },
  { id: 'cookies', label: 'Cookie Policy', status: 'completed', href: '/cookie-policy' },
  { id: 'tools', label: 'Functional Online Tools (12)', status: 'completed', href: '/tools' },
  { id: 'tool-content', label: 'Unique Tool Descriptions & Guides', status: 'completed', href: '/tools/image-compressor' },
  { id: 'ga', label: 'Google Analytics / GTM (GTM-MJJX82TW)', status: 'completed' },
  { id: 'gsc', label: 'Google Search Console Verification', status: 'completed' },
  { id: 'sitemap', label: 'XML Sitemap (/sitemap.xml)', status: 'completed', href: '/sitemap.xml' },
  { id: 'robots', label: 'Robots.txt (/robots.txt)', status: 'completed', href: '/robots.txt' },
  { id: 'blog', label: 'Original Blog Articles', status: 'pending' },
  { id: 'adsense', label: 'Google AdSense Publisher ID', status: 'pending' },
  { id: 'adstxt', label: 'Ads.txt Configuration', status: 'needs_review' },
];

export default function AdminDashboardPage() {
  const [publisherId, setPublisherId] = useState('');
  const [adsEnabled, setAdsEnabled] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('dts_adsense_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.publisherId) setPublisherId(parsed.publisherId);
        if (typeof parsed.adsEnabled === 'boolean') setAdsEnabled(parsed.adsEnabled);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(
      'dts_adsense_config',
      JSON.stringify({ publisherId: publisherId.trim(), adsEnabled })
    );
    setSavedMsg('Settings saved locally.');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const checks = INITIAL_CHECKS.map((item) => {
    if (item.id === 'adsense' && publisherId.trim().startsWith('ca-pub-')) {
      return { ...item, status: 'completed' as CheckStatus };
    }
    return item;
  });

  const completedCount = checks.filter((c) => c.status === 'completed').length;
  const pendingCount = checks.length - completedCount;
  const readinessPct = Math.round((completedCount / checks.length) * 100);

  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <h1 className="font-heading text-2xl font-extrabold text-[#0F172A] sm:text-3xl dark:text-white">
            Admin &amp; AdSense Readiness Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Internal readiness checklist and AdSense configuration for DailyToolStation.com.
          </p>
        </div>

        {/* Readiness Summary */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-[#0F172A] dark:text-white">
                Internal Readiness Score: {readinessPct}%
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                {completedCount} completed &middot; {pendingCount} pending/review &middot; Note: This is an internal checklist, not an official Google AdSense approval score.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              {completedCount} / {checks.length} Ready
            </span>
          </div>

          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#16A34A] transition-all duration-300"
              style={{ width: `${readinessPct}%` }}
            />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Checklist */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-heading text-base font-bold text-[#0F172A] dark:text-white">
              AdSense Readiness Checklist
            </h2>
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {checks.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="flex items-center gap-2.5">
                    {item.status === 'completed' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    ) : item.status === 'needs_review' ? (
                      <Clock className="h-4 w-4 shrink-0 text-amber-500" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                    )}
                    <span className="font-medium text-[#0F172A] dark:text-slate-200">
                      {item.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        item.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                          : item.status === 'needs_review'
                            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
                      }`}
                    >
                      {item.status === 'completed'
                        ? 'Completed'
                        : item.status === 'needs_review'
                          ? 'Needs Review'
                          : 'Pending'}
                    </span>
                    {item.href && (
                      <Link href={item.href} className="text-primary hover:text-primary-hover" aria-label={`View ${item.label}`}>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* AdSense Settings */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              <h2 className="font-heading text-base font-bold text-[#0F172A] dark:text-white">
                Google AdSense Configuration
              </h2>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-muted">
                  AdSense Publisher ID
                </label>
                <input
                  type="text"
                  value={publisherId}
                  onChange={(e) => setPublisherId(e.target.value)}
                  placeholder="ca-pub-xxxxxxxxxxxxxxxx"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm font-medium text-body dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={adsEnabled}
                  onChange={(e) => setAdsEnabled(e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                <span>Enable Advertisements (keep off until approved)</span>
              </label>

              <button
                type="submit"
                className="w-full rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-hover"
              >
                Save Configuration
              </button>

              {savedMsg && (
                <p className="text-center text-xs font-semibold text-emerald-600">{savedMsg}</p>
              )}
            </form>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
