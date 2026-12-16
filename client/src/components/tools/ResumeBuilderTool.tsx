'use client';

import React, { useState } from 'react';
import { Printer } from 'lucide-react';

export function ResumeBuilderTool() {
  const [name, setName] = useState('Aarav Sharma');
  const [role, setRole] = useState('Full-Stack Software Developer');
  const [email, setEmail] = useState('aarav.sharma@example.com');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [summary, setSummary] = useState(
    'Results-driven software developer with experience building fast, scalable web applications using React, Next.js, TypeScript, and Node.js.'
  );
  const [experience, setExperience] = useState(
    'Software Engineer — TechCorp (2023–Present)\n• Built responsive web dashboards and REST APIs serving 50K+ monthly users.\n• Improved page load performance by 40% using Next.js.'
  );
  const [skills, setSkills] = useState('React, Next.js, TypeScript, Tailwind CSS, Node.js, MongoDB');

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 print:hidden dark:border-slate-800 dark:bg-slate-900">
        <h3 className="font-heading text-base font-bold text-heading dark:text-white">
          Resume Details
        </h3>

        <div className="space-y-3 text-sm">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Job Title"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <textarea
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Professional Summary"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <textarea
            rows={4}
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder="Experience"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <input
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="Skills (comma separated)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
        >
          <Printer className="h-4 w-4" />
          <span>Print / Save as PDF</span>
        </button>
      </div>

      {/* Live A4 Resume Preview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-7 dark:border-slate-800">
        <div className="border-b border-slate-200 pb-4">
          <h2 className="font-heading text-2xl font-extrabold text-[#0B1120]">{name}</h2>
          <p className="text-sm font-semibold text-primary">{role}</p>
          <p className="mt-1 text-xs text-slate-500">
            {email} &middot; {phone}
          </p>
        </div>

        <div className="mt-4 space-y-4 text-sm text-slate-700">
          <div>
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-400">
              Summary
            </h3>
            <p className="mt-1 leading-relaxed">{summary}</p>
          </div>

          <div>
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-400">
              Experience
            </h3>
            <p className="mt-1 whitespace-pre-line leading-relaxed">{experience}</p>
          </div>

          <div>
            <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-slate-400">
              Skills
            </h3>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {skills
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean)
                .map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
