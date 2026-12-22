'use client';

import React, { useState } from 'react';

const GST_RATES = [5, 12, 18, 28];

export function GstCalculatorTool() {
  const [amount, setAmount] = useState(1000);
  const [rate, setRate] = useState(18);
  const [mode, setMode] = useState<'exclusive' | 'inclusive'>('exclusive');

  let baseAmount = amount;
  let gstAmount = 0;
  let totalAmount = amount;

  if (amount > 0) {
    if (mode === 'exclusive') {
      gstAmount = (amount * rate) / 100;
      totalAmount = amount + gstAmount;
    } else {
      baseAmount = amount / (1 + rate / 100);
      gstAmount = amount - baseAmount;
      totalAmount = amount;
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-2 gap-2">
          {(['exclusive', 'inclusive'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-xl border py-2 text-xs font-semibold capitalize ${
                mode === m ? 'border-primary bg-surface-blue text-primary' : 'border-slate-200'
              }`}
            >
              GST {m}
            </button>
          ))}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted">Amount</label>
          <input
            type="number"
            min={0}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted">GST Rate (%)</label>
          <div className="grid grid-cols-4 gap-2">
            {GST_RATES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRate(r)}
                className={`rounded-xl border py-2 text-xs font-bold ${
                  rate === r ? 'border-primary bg-surface-blue text-primary' : 'border-slate-200'
                }`}
              >
                {r}%
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex justify-between rounded-xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-muted">Base Amount</span>
          <span className="font-bold text-[#0F172A] dark:text-white">{baseAmount.toFixed(2)}</span>
        </div>
        <div className="flex justify-between rounded-xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-muted">Total GST ({rate}%)</span>
          <span className="font-bold text-primary">{gstAmount.toFixed(2)}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <span className="text-muted">CGST ({rate / 2}%)</span>
            <p className="mt-0.5 text-sm font-bold">{(gstAmount / 2).toFixed(2)}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <span className="text-muted">SGST ({rate / 2}%)</span>
            <p className="mt-0.5 text-sm font-bold">{(gstAmount / 2).toFixed(2)}</p>
          </div>
        </div>
        <div className="flex justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm dark:border-emerald-900/40 dark:bg-emerald-950/30">
          <span className="font-semibold text-emerald-800 dark:text-emerald-300">Total Amount</span>
          <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
            {totalAmount.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
