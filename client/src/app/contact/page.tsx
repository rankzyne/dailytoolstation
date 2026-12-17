import React from 'react';
import type { Metadata } from 'next';
import { Mail, Globe } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'Contact Us | DailyToolStation',
  description:
    'Get in touch with the DailyToolStation (dailytoolstation.com) team for support, feedback, or inquiries.',
  alternates: {
    canonical: '/contact',
  },
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-extrabold text-[#0B1120] dark:text-white">
          Contact Us
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Have a question, feedback, or tool suggestion? We&apos;d love to hear
          from you.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900">
            <Mail className="h-6 w-6 text-primary" />
            <h2 className="mt-3 font-heading text-lg font-bold text-[#0B1120] dark:text-white">
              Email Support
            </h2>
            <p className="mt-1 text-sm text-muted">
              Reach out to us anytime for help or business inquiries.
            </p>
            <a
              href="mailto:contact@dailytoolstation.com"
              className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
            >
              contact@dailytoolstation.com
            </a>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900">
            <Globe className="h-6 w-6 text-primary" />
            <h2 className="mt-3 font-heading text-lg font-bold text-[#0B1120] dark:text-white">
              Website
            </h2>
            <p className="mt-1 text-sm text-muted">
              All Your Everyday Tools. One Destination.
            </p>
            <span className="mt-3 inline-block text-sm font-semibold text-heading dark:text-white">
              https://dailytoolstation.com
            </span>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
