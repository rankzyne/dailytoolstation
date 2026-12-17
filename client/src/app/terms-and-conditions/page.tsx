import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Terms & Conditions | DailyToolStation',
  description:
    'Terms and Conditions for using DailyToolStation (dailytoolstation.com) free online tools.',
  alternates: {
    canonical: '/terms-and-conditions',
  },
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-extrabold text-[#0B1120] dark:text-white">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-muted">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed sm:text-base">
          <section>
            <h2 className="font-heading text-xl font-bold text-[#0B1120] dark:text-white">
              1. Acceptance of Terms
            </h2>
            <p className="mt-2">
              By accessing and using <strong>DailyToolStation</strong>{' '}
              (dailytoolstation.com), you agree to be bound by these Terms and
              Conditions.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-[#0B1120] dark:text-white">
              2. Use of Free Online Tools
            </h2>
            <p className="mt-2">
              All tools on DailyToolStation are provided free of charge for
              personal, educational, and business use. You are solely
              responsible for the files and content you process using our
              browser-based tools.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-[#0B1120] dark:text-white">
              3. Disclaimer of Warranties
            </h2>
            <p className="mt-2">
              The platform is provided on an &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; basis without warranties of any kind. We
              recommend keeping backups of your original files before
              processing.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
