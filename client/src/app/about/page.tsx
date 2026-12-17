import React from 'react';
import type { Metadata } from 'next';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'About Us | DailyToolStation',
  description:
    'Learn about DailyToolStation (dailytoolstation.com) – All Your Everyday Tools. One Destination.',
  alternates: {
    canonical: '/about',
  },
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl font-extrabold text-[#0B1120] dark:text-white">
          About DailyToolStation
        </h1>
        <p className="mt-3 text-base font-medium text-primary">
          All Your Everyday Tools. One Destination.
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed sm:text-base">
          <p>
            <strong>DailyToolStation</strong> (dailytoolstation.com) is built
            with a simple mission: to make everyday digital tasks fast,
            accessible, and free for everyone around the world.
          </p>
          <p>
            Whether you need to compress an image, resize a photo for an online
            form, merge PDF documents, or generate a QR code, our tools run
            directly in your browser—with zero compulsory sign-ups and a
            privacy-first design.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
