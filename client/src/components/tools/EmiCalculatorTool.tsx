'use client';

import React, { useState } from 'react';

export function EmiCalculatorTool() {
  const [principal, setPrincipal] = useState(500000);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(5);

  const monthlyRate = rate / 12 / 100;
  const months = years * 12;

  let emi = 0;
  if (principal > 0 && months > 0) {
    if (monthlyRate === 0) {
      emi = principal / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      emi = (principal * monthlyRate * factor) / (factor - 1);
    }
  }

  const totalPayment = emi * months;
  const totalInterest = Math.max(0, totalPayment - principal);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="mb-1.5 flex justify-between text-sm font-semibold">
            <span>Loan Amount</span>
            <span className="text-primary">{principal.toLocaleString()}</span>
          </div>
          <input
            type="range"
            min={10000}
            max={10000000}
            step={10000}
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-sm font-semibold">
            <span>Interest Rate (% p.a.)</span>
            <span className="text-primary">{rate}%</span>
          </div>
          <input
            type="range"
            min={1}
            max={25}
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>

        <div>
          <div className="mb-1.5 flex justify-between text-sm font-semibold">
            <span>Loan Tenure (Years)</span>
            <span className="text-primary">{years} yrs</span>
          </div>
          <input
            type="range"
            min={1}
            max={30}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="rounded-xl border border-slate-200 bg-white p-5 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Monthly EMI</p>
          <p className="mt-1 font-heading text-3xl font-extrabold text-primary">
            {Math.round(emi).toLocaleString()}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-muted">Principal Amount</p>
            <p className="mt-1 font-bold text-[#0F172A] dark:text-white">
              {principal.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-muted">Total Interest</p>
            <p className="mt-1 font-bold text-amber-600">
              {Math.round(totalInterest).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Total Payment (Principal + Interest)</span>
            <span className="font-bold text-[#0F172A] dark:text-white">
              {Math.round(totalPayment).toLocaleString()}
            </span>
          </div>
        </div>

        <p className="text-[11px] text-muted">
          Note: Results are estimates based on reducing-balance monthly compounding. Actual bank terms may vary.
        </p>
      </div>
    </div>
  );
}
