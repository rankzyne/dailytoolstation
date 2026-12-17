import React from 'react';
import Image from 'next/image';
import { CheckCircle2, Zap, ShieldCheck, UserCheck, Sparkles } from 'lucide-react';

const TRUST_INDICATORS = [
  { label: '100% Free', icon: CheckCircle2 },
  { label: 'No Signup', icon: UserCheck },
  { label: 'Fast & Easy', icon: Zap },
  { label: 'Privacy First', icon: ShieldCheck },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#EFF4FF] via-[#F7F9FF] to-white py-4 sm:py-5 lg:py-6 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
      {/* Subtle curved decorative background shape behind illustration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[620px] rounded-full bg-gradient-to-br from-[#315CFF]/10 via-[#6548F5]/8 to-transparent blur-2xl"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[52%_48%] lg:gap-6">
          {/* Left Column (52%) */}
          <div className="text-center lg:text-left">
            <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-[-0.025em] text-[#0B1026] sm:text-4xl lg:text-[54px] lg:leading-[1.2] dark:text-white">
              All Your Everyday Tools.
              <br />
              <span className="mt-2 inline-block bg-gradient-to-r from-[#315CFF] to-[#6548F5] bg-clip-text text-transparent">
                One Destination
              </span>
            </h1>

            <p className="mx-auto mt-3.5 max-w-xl text-base leading-relaxed text-[#475569] sm:text-[18px] lg:mx-0 dark:text-slate-300">
              A free, fast and easy-to-use collection of online tools for your
              daily work, study and business needs.
            </p>

            {/* Trust Indicators */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
              {TRUST_INDICATORS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1026] shadow-xs transition-colors hover:border-primary/30 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Icon className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (48%): 3D-style Angled Laptop Illustration */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[480px]">
              <Image
                src="/images/hero-laptop.svg"
                alt="DailyToolStation online tools platform illustration on a laptop with floating PDF, Image, Code, Business, and AI icons"
                width={520}
                height={330}
                priority
                className="h-auto w-full select-none"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
