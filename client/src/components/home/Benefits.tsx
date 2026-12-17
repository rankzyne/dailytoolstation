import React from 'react';
import {
  Sparkles,
  BadgeDollarSign,
  UserX,
  Smartphone,
  ShieldCheck,
  Feather,
} from 'lucide-react';

const BENEFITS = [
  {
    title: 'Easy to use',
    description: 'Clean, intuitive interfaces designed for everyone.',
    icon: Sparkles,
  },
  {
    title: 'Free core tools',
    description: 'Essential everyday utilities available at zero cost.',
    icon: BadgeDollarSign,
  },
  {
    title: 'No compulsory registration',
    description: 'Jump straight into your task without creating an account.',
    icon: UserX,
  },
  {
    title: 'Mobile friendly',
    description: 'Works smoothly on phones, tablets, and desktop screens.',
    icon: Smartphone,
  },
  {
    title: 'Privacy-focused processing',
    description: 'Designed to minimize data retention and respect your privacy.',
    icon: ShieldCheck,
  },
  {
    title: 'Lightweight experience',
    description: 'Fast page loads without bloated scripts or clutter.',
    icon: Feather,
  },
];

export function Benefits() {
  return (
    <section id="why-toolnest" className="py-12 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-heading text-2xl font-bold text-heading sm:text-3xl dark:text-white">
            Why Choose DailyToolStation?
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base dark:text-slate-400">
            Built for speed, clarity, and everyday productivity.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-blue text-primary dark:bg-blue-950/60 dark:text-blue-400">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading text-base font-bold text-heading dark:text-white">
                    {benefit.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted dark:text-slate-400">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
