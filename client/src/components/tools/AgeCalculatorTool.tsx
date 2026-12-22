'use client';

import React, { useState } from 'react';
import { Calendar } from 'lucide-react';

export function AgeCalculatorTool() {
  const [dob, setDob] = useState('2000-01-01');
  const [targetDate, setTargetDate] = useState(() => new Date().toISOString().split('T')[0]);

  const birth = new Date(dob);
  const target = new Date(targetDate);
  const valid = !isNaN(birth.getTime()) && !isNaN(target.getTime()) && target >= birth;

  let years = 0;
  let months = 0;
  let days = 0;
  let totalDays = 0;
  let nextBirthdayDays = 0;

  if (valid) {
    years = target.getFullYear() - birth.getFullYear();
    months = target.getMonth() - birth.getMonth();
    days = target.getDate() - birth.getDate();

    if (days < 0) {
      months -= 1;
      const prevMonth = new Date(target.getFullYear(), target.getMonth(), 0);
      days += prevMonth.getDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    totalDays = Math.floor((target.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));

    const nextBday = new Date(target.getFullYear(), birth.getMonth(), birth.getDate());
    if (nextBday < target) nextBday.setFullYear(target.getFullYear() + 1);
    nextBirthdayDays = Math.ceil((nextBday.getTime() - target.getTime()) / (1000 * 60 * 60 * 24));
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted">Date of Birth</label>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted">Age at the Date of</label>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900/60">
        {valid ? (
          <div className="space-y-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Calendar className="h-4 w-4" />
              <span>Exact Age</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="font-heading text-3xl font-extrabold text-primary">{years}</p>
                <p className="mt-1 text-xs font-medium text-muted">Years</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="font-heading text-3xl font-extrabold text-[#0F172A] dark:text-white">{months}</p>
                <p className="mt-1 text-xs font-medium text-muted">Months</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <p className="font-heading text-3xl font-extrabold text-[#0F172A] dark:text-white">{days}</p>
                <p className="mt-1 text-xs font-medium text-muted">Days</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                <span className="text-muted">Total Days Lived:</span>
                <p className="mt-0.5 text-sm font-bold text-[#0F172A] dark:text-white">
                  {totalDays.toLocaleString()} days
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                <span className="text-muted">Next Birthday In:</span>
                <p className="mt-0.5 text-sm font-bold text-emerald-600">
                  {nextBirthdayDays} days
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm font-medium text-rose-600">
            Target date must be on or after the date of birth.
          </p>
        )}
      </div>
    </div>
  );
}
