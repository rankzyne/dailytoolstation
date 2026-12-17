'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    question: 'Is DailyToolStation free to use?',
    answer:
      'Yes. DailyToolStation is designed to provide free core online tools for everyday PDF, image, and business tasks without requiring a paid subscription.',
  },
  {
    question: 'Do I need to create an account or sign up?',
    answer:
      'No. You can use DailyToolStation without compulsory registration. Your favorites and recently used tools are saved locally in your browser.',
  },
  {
    question: 'How does DailyToolStation handle my privacy?',
    answer:
      'DailyToolStation is built with a privacy-focused approach. All 12 core tools run directly in your browser without uploading your files to our servers.',
  },
  {
    question: 'Can I use DailyToolStation on my mobile phone?',
    answer:
      'Yes. DailyToolStation is fully responsive and works smoothly on mobile phones, tablets, laptops, and desktop monitors.',
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-t border-slate-100 bg-surface-secondary/60 py-12 sm:py-14 dark:border-slate-800/80 dark:bg-slate-900/40"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-heading text-2xl font-bold text-heading sm:text-3xl dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base dark:text-slate-400">
            Everything you need to know about DailyToolStation.
          </p>
        </div>

        <div className="mt-8 space-y-3">
          {FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-heading text-[15px] font-semibold text-heading transition-colors hover:bg-slate-50/70 dark:text-white dark:hover:bg-slate-800/50"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-primary' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-3.5 text-sm leading-relaxed text-body dark:border-slate-800 dark:text-slate-300">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
