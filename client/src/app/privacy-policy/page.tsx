import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Privacy Policy | DailyToolStation',
  description:
    'Privacy Policy for DailyToolStation (dailytoolstation.com) explaining how we handle data, cookies, and Google AdSense.',
  alternates: {
    canonical: '/privacy-policy',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-extrabold text-[#0B1120] dark:text-white">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-muted">Last updated: December 2026</p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed sm:text-base">
          <section>
            <h2 className="font-heading text-xl font-bold text-[#0B1120] dark:text-white">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              At <strong>DailyToolStation</strong> (dailytoolstation.com), we
              respect your privacy. All image, PDF, and utility tools run
              directly in your browser. We do not upload, store, or sell your
              personal files, images, or documents on our servers.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-[#0B1120] dark:text-white">
              2. Local Storage
            </h2>
            <p className="mt-2">
              We use your browser&apos;s local storage solely to remember your
              theme preference, favorite tools, and recently used tools. You can
              clear this data at any time from your browser settings.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-[#0B1120] dark:text-white">
              3. Cookies &amp; Google AdSense
            </h2>
            <p className="mt-2">
              We may use third-party advertising partners such as Google
              AdSense. Google uses cookies (including the DoubleClick cookie) to
              serve ads based on your prior visits to this website or other
              websites. You may opt out of personalized advertising by visiting
              Google&apos;s Ads Settings.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-xl font-bold text-[#0B1120] dark:text-white">
              4. Contact Us
            </h2>
            <p className="mt-2">
              If you have any questions about this Privacy Policy, please
              contact us at{' '}
              <a
                href="mailto:contact@dailytoolstation.com"
                className="font-semibold text-primary hover:underline"
              >
                contact@dailytoolstation.com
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
