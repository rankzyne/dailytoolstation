import React from 'react';
import { MousePointerClick, UploadCloud, Download } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Choose a tool',
    description:
      'Browse categories or use the smart search bar to find the exact PDF, image, or business tool you need.',
    icon: MousePointerClick,
  },
  {
    step: '02',
    title: 'Upload or enter your information',
    description:
      'Add your file or enter your details directly in your browser with a clean, distraction-free interface.',
    icon: UploadCloud,
  },
  {
    step: '03',
    title: 'Process and download',
    description:
      'Get your result in seconds and download it immediately—no account or registration required.',
    icon: Download,
  },
];

export function HowItWorks() {
  return (
    <section className="border-t border-slate-100 bg-surface-secondary/60 py-12 sm:py-14 dark:border-slate-800/80 dark:bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-bold text-heading sm:text-3xl dark:text-white">
            How It Works
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base dark:text-slate-400">
            Three simple steps to get your digital tasks done faster.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-blue text-primary dark:bg-blue-950/60 dark:text-blue-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-heading text-sm font-bold text-slate-300 dark:text-slate-700">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-heading text-lg font-bold text-heading dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-body dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
