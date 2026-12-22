import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SITE_NAME, CONTACT_EMAIL } from '@/config/site';

export const metadata: Metadata = {
  title: `Cookie Policy | ${SITE_NAME}`,
  description: `Cookie Policy for ${SITE_NAME} (dailytoolstation.com) explaining local storage, Google Analytics, and advertising cookies.`,
  alternates: {
    canonical: '/cookie-policy',
  },
};

export default function CookiePolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-extrabold text-[#0F172A] dark:text-white">
          Cookie Policy
        </h1>
        <p className="mt-2 text-sm text-muted">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed sm:text-base">
          <section>
            <h2 className="font-heading text-xl font-bold text-[#0F172A] dark:text-white">
              1. How We Use Cookies &amp; Local Storage
            </h2>
            <p className="mt-2">
              <strong>{SITE_NAME}</strong> uses browser local storage to save
              your theme preference (light/dark mode), favorite tools, and
              recently used tools. All file processing happens locally in your
              browser without uploading your files to our servers.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-[#0F172A] dark:text-white">
              2. Analytics &amp; Advertising Cookies
            </h2>
            <p className="mt-2">
              We use Google Tag Manager / Google Analytics to understand
              aggregate website traffic and improve our tools. In the future,
              third-party vendors including Google AdSense may use cookies to
              serve ads based on your prior visits to this or other websites.
              You can manage or disable cookies through your browser settings.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-[#0F172A] dark:text-white">
              3. Contact
            </h2>
            <p className="mt-2">
              For questions about our Cookie Policy, email{' '}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-primary hover:underline"
              >
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
