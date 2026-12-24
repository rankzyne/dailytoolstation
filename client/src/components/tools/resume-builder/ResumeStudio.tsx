'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  User,
  FileText,
  Briefcase,
  GraduationCap,
  Wrench,
  FolderGit2,
  LayoutTemplate,
  CheckCircle2,
  Plus,
  Trash2,
  Printer,
  Download,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';

type SectionTab =
  | 'personal'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'templates'
  | 'ats';

type TemplateId = 'ats-classic' | 'modern-blue' | 'corporate-navy' | 'minimal-grey';

interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  dates: string;
  bullets: string;
}

interface EducationItem {
  id: string;
  school: string;
  degree: string;
  dates: string;
  score: string;
}

interface ProjectItem {
  id: string;
  name: string;
  tech: string;
  description: string;
}

interface ResumeData {
  name: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: string;
  projects: ProjectItem[];
}

const DEFAULT_RESUME: ResumeData = {
  name: 'Aarav Sharma',
  role: 'Full-Stack Software Developer',
  email: 'aarav.sharma@example.com',
  phone: '+91 98765 43210',
  location: 'Bengaluru, India',
  linkedin: 'linkedin.com/in/aaravsharma',
  summary:
    'Results-driven software developer with experience building fast, scalable web applications using React, Next.js, TypeScript, and Node.js.',
  experience: [
    {
      id: 'exp-1',
      company: 'TechCorp Solutions',
      role: 'Software Engineer',
      dates: '2023 – Present',
      bullets:
        'Built responsive web dashboards and REST APIs serving 50K+ monthly users.\nImproved page load performance by 40% using Next.js and code splitting.',
    },
  ],
  education: [
    {
      id: 'edu-1',
      school: 'National Institute of Technology',
      degree: 'B.Tech in Computer Science',
      dates: '2019 – 2023',
      score: '8.6 CGPA',
    },
  ],
  skills: 'React, Next.js, TypeScript, Tailwind CSS, Node.js, MongoDB, Git',
  projects: [
    {
      id: 'proj-1',
      name: 'DailyToolStation',
      tech: 'Next.js, TypeScript, Node.js',
      description: 'Built a browser-side suite of image, PDF, and productivity utilities.',
    },
  ],
};

const STORAGE_KEY = 'dts_resume_draft_v1';

export function ResumeStudio() {
  const [data, setData] = useState<ResumeData>(DEFAULT_RESUME);
  const [activeTab, setActiveTab] = useState<SectionTab>('personal');
  const [template, setTemplate] = useState<TemplateId>('modern-blue');
  const [accentColor, setAccentColor] = useState<string>('#2563EB');

  // Load saved local draft once
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setData(JSON.parse(saved));
    } catch {
      // ignore invalid local storage
    }
  }, []);

  // Debounced autosave
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // ignore storage quota errors
      }
    }, 400);
    return () => clearTimeout(t);
  }, [data]);

  const atsChecks = useMemo(() => {
    const checks = [
      { label: 'Full Name & Job Title', pass: Boolean(data.name.trim() && data.role.trim()), tab: 'personal' as SectionTab },
      { label: 'Contact Email & Phone', pass: Boolean(data.email.trim() && data.phone.trim()), tab: 'personal' as SectionTab },
      { label: 'Professional Summary (40+ chars)', pass: data.summary.trim().length >= 40, tab: 'summary' as SectionTab },
      { label: 'At least 1 Experience Entry', pass: data.experience.length > 0, tab: 'experience' as SectionTab },
      { label: 'Education Details', pass: data.education.length > 0, tab: 'education' as SectionTab },
      { label: 'At least 4 Skills', pass: data.skills.split(',').filter((s) => s.trim()).length >= 4, tab: 'skills' as SectionTab },
    ];
    const score = Math.round((checks.filter((c) => c.pass).length / checks.length) * 100);
    return { checks, score };
  }, [data]);

  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  const handleDownloadPdf = async () => {
    setIsExportingPdf(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      const pageW = 595.28; // A4 width in pt
      const pageH = 841.89; // A4 height in pt
      const margin = 42;
      const maxW = pageW - margin * 2;

      let page = pdfDoc.addPage([pageW, pageH]);
      let y = pageH - margin;

      const ensureSpace = (needed: number) => {
        if (y - needed < margin) {
          page = pdfDoc.addPage([pageW, pageH]);
          y = pageH - margin;
        }
      };

      const wrapText = (text: string, size: number, font: typeof fontRegular) => {
        const words = text.split(/\s+/);
        const lines: string[] = [];
        let line = '';
        for (const w of words) {
          const test = line ? `${line} ${w}` : w;
          if (font.widthOfTextAtSize(test, size) > maxW && line) {
            lines.push(line);
            line = w;
          } else {
            line = test;
          }
        }
        if (line) lines.push(line);
        return lines;
      };

      const drawSectionTitle = (title: string) => {
        ensureSpace(28);
        y -= 10;
        page.drawText(title.toUpperCase(), {
          x: margin,
          y,
          size: 10,
          font: fontBold,
          color: rgb(0.145, 0.388, 0.922),
        });
        y -= 5;
        page.drawLine({
          start: { x: margin, y },
          end: { x: pageW - margin, y },
          thickness: 0.75,
          color: rgb(0.85, 0.88, 0.93),
        });
        y -= 14;
      };

      // Header
      page.drawText(data.name || 'Your Name', {
        x: margin,
        y,
        size: 20,
        font: fontBold,
        color: rgb(0.06, 0.09, 0.16),
      });
      y -= 18;
      if (data.role) {
        page.drawText(data.role, {
          x: margin,
          y,
          size: 11,
          font: fontBold,
          color: rgb(0.145, 0.388, 0.922),
        });
        y -= 15;
      }
      const contactLine = [data.email, data.phone, data.location, data.linkedin]
        .filter(Boolean)
        .join('  |  ');
      if (contactLine) {
        for (const l of wrapText(contactLine, 9, fontRegular)) {
          page.drawText(l, { x: margin, y, size: 9, font: fontRegular, color: rgb(0.35, 0.4, 0.48) });
          y -= 12;
        }
      }
      y -= 6;

      // Summary
      if (data.summary.trim()) {
        drawSectionTitle('Summary');
        for (const l of wrapText(data.summary.trim(), 10, fontRegular)) {
          ensureSpace(14);
          page.drawText(l, { x: margin, y, size: 10, font: fontRegular, color: rgb(0.2, 0.25, 0.33) });
          y -= 14;
        }
      }

      // Experience
      if (data.experience.length > 0) {
        drawSectionTitle('Experience');
        for (const exp of data.experience) {
          ensureSpace(30);
          const heading = `${exp.role}${exp.company ? ` — ${exp.company}` : ''}`;
          page.drawText(heading, { x: margin, y, size: 10.5, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
          if (exp.dates) {
            const dw = fontRegular.widthOfTextAtSize(exp.dates, 9.5);
            page.drawText(exp.dates, { x: pageW - margin - dw, y, size: 9.5, font: fontRegular, color: rgb(0.4, 0.45, 0.52) });
          }
          y -= 14;
          for (const rawBullet of exp.bullets.split('\n').filter((b) => b.trim())) {
            const clean = `• ${rawBullet.replace(/^•\s*/, '').trim()}`;
            for (const l of wrapText(clean, 9.5, fontRegular)) {
              ensureSpace(13);
              page.drawText(l, { x: margin + 6, y, size: 9.5, font: fontRegular, color: rgb(0.2, 0.25, 0.33) });
              y -= 13;
            }
          }
          y -= 6;
        }
      }

      // Education
      if (data.education.length > 0) {
        drawSectionTitle('Education');
        for (const edu of data.education) {
          ensureSpace(18);
          const title = `${edu.degree}${edu.school ? ` — ${edu.school}` : ''}`;
          page.drawText(title, { x: margin, y, size: 10, font: fontBold, color: rgb(0.06, 0.09, 0.16) });
          const right = [edu.score, edu.dates].filter(Boolean).join(' • ');
          if (right) {
            const rw = fontRegular.widthOfTextAtSize(right, 9.5);
            page.drawText(right, { x: pageW - margin - rw, y, size: 9.5, font: fontRegular, color: rgb(0.4, 0.45, 0.52) });
          }
          y -= 16;
        }
      }

      // Skills
      if (data.skills.trim()) {
        drawSectionTitle('Skills');
        for (const l of wrapText(data.skills.trim(), 9.5, fontRegular)) {
          ensureSpace(14);
          page.drawText(l, { x: margin, y, size: 9.5, font: fontRegular, color: rgb(0.2, 0.25, 0.33) });
          y -= 13;
        }
      }

      // Projects
      if (data.projects.length > 0) {
        drawSectionTitle('Projects');
        for (const p of data.projects) {
          ensureSpace(20);
          const title = `${p.name}${p.tech ? ` (${p.tech})` : ''}`;
          for (const l of wrapText(`${title} — ${p.description}`, 9.5, fontRegular)) {
            ensureSpace(13);
            page.drawText(l, { x: margin, y, size: 9.5, font: fontRegular, color: rgb(0.2, 0.25, 0.33) });
            y -= 13;
          }
          y -= 4;
        }
      }

      const bytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName = (data.name || 'Resume').trim().replace(/[^a-zA-Z0-9]+/g, '_');
      a.download = `${safeName}_Resume.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrintIsolated = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }

    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const expHtml = data.experience
      .map(
        (exp) => `
        <div class="entry">
          <div class="row"><strong>${esc(exp.role)}${exp.company ? ` — ${esc(exp.company)}` : ''}</strong><span>${esc(exp.dates)}</span></div>
          <ul>${exp.bullets
            .split('\n')
            .filter((b) => b.trim())
            .map((b) => `<li>${esc(b.replace(/^•\s*/, ''))}</li>`)
            .join('')}</ul>
        </div>`
      )
      .join('');

    const eduHtml = data.education
      .map(
        (edu) => `
        <div class="row"><strong>${esc(edu.degree)}${edu.school ? ` — ${esc(edu.school)}` : ''}</strong><span>${esc([edu.score, edu.dates].filter(Boolean).join(' • '))}</span></div>`
      )
      .join('');

    const projHtml = data.projects
      .map(
        (p) => `<div class="entry"><strong>${esc(p.name)}</strong>${p.tech ? ` (${esc(p.tech)})` : ''} — ${esc(p.description)}</div>`
      )
      .join('');

    doc.open();
    doc.write(`<!doctype html><html><head><title>${esc(data.name || 'Resume')}</title><style>
      @page { size: A4 portrait; margin: 12mm; }
      body { font-family: system-ui, -apple-system, sans-serif; color: #0F172A; margin: 0; padding: 0; font-size: 11pt; line-height: 1.45; }
      h1 { margin: 0; font-size: 20pt; }
      .role { color: ${accentColor}; font-weight: 700; font-size: 11pt; margin: 2px 0 4px; }
      .contact { font-size: 9.5pt; color: #475569; margin-bottom: 12px; border-bottom: 2px solid ${accentColor}; padding-bottom: 8px; }
      h2 { font-size: 10pt; text-transform: uppercase; letter-spacing: 0.06em; color: ${accentColor}; border-bottom: 1px solid #E2E8F0; padding-bottom: 3px; margin: 14px 0 6px; break-after: avoid; }
      .entry { margin-bottom: 8px; break-inside: avoid; }
      .row { display: flex; justify-content: space-between; font-size: 10pt; }
      ul { margin: 4px 0 0; padding-left: 18px; font-size: 10pt; }
    </style></head><body>
      <h1>${esc(data.name || 'Your Name')}</h1>
      <div class="role">${esc(data.role)}</div>
      <div class="contact">${esc([data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(' • '))}</div>
      ${data.summary.trim() ? `<h2>Summary</h2><p>${esc(data.summary)}</p>` : ''}
      ${data.experience.length ? `<h2>Experience</h2>${expHtml}` : ''}
      ${data.education.length ? `<h2>Education</h2>${eduHtml}` : ''}
      ${data.skills.trim() ? `<h2>Skills</h2><p>${esc(data.skills)}</p>` : ''}
      ${data.projects.length ? `<h2>Projects</h2>${projHtml}` : ''}
    </body></html>`);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) document.body.removeChild(iframe);
      }, 1000);
    }, 150);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.name.toLowerCase().replace(/\s+/g, '-') || 'resume'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sidebarTabs: { id: SectionTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'personal', label: 'Personal', icon: User },
    { id: 'summary', label: 'Summary', icon: FileText },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'education', label: 'Education', icon: GraduationCap },
    { id: 'skills', label: 'Skills', icon: Wrench },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'templates', label: 'Templates', icon: LayoutTemplate },
    { id: 'ats', label: 'ATS Check', icon: CheckCircle2 },
  ];

  return (
    <div className="mx-auto max-w-[1440px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-3 print:hidden dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
            ATS Compatibility: {atsChecks.score}%
          </span>
          <span className="hidden text-xs text-muted sm:inline">Auto-saved locally</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setData(DEFAULT_RESUME)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            onClick={handlePrintIsolated}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-5 py-2 text-xs font-bold text-white shadow-md hover:shadow-lg disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isExportingPdf ? 'Generating...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {/* 3-Panel Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-[180px_1fr_520px]">
        {/* Left Sidebar */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50/60 p-2.5 lg:flex-col lg:border-b-0 lg:border-r print:hidden dark:border-slate-800 dark:bg-slate-900/60">
          {sidebarTabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                  active ? 'bg-[#2563EB] text-white shadow-sm' : 'text-slate-700 hover:bg-slate-200/70'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Center Editor Panel */}
        <div className="p-5 sm:p-6 print:hidden">
          {activeTab === 'personal' && (
            <div className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F172A]">Personal Details</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={data.name}
                  onChange={(e) => setData({ ...data, name: e.target.value })}
                  placeholder="Full Name"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={data.role}
                  onChange={(e) => setData({ ...data, role: e.target.value })}
                  placeholder="Job Title"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  value={data.email}
                  onChange={(e) => setData({ ...data, email: e.target.value })}
                  placeholder="Email"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="tel"
                  value={data.phone}
                  onChange={(e) => setData({ ...data, phone: e.target.value })}
                  placeholder="Phone"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={data.location}
                  onChange={(e) => setData({ ...data, location: e.target.value })}
                  placeholder="City, Country"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={data.linkedin}
                  onChange={(e) => setData({ ...data, linkedin: e.target.value })}
                  placeholder="LinkedIn / Portfolio"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {activeTab === 'summary' && (
            <div className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F172A]">Professional Summary</h3>
              <textarea
                rows={5}
                value={data.summary}
                onChange={(e) => setData({ ...data, summary: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm"
              />
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-[#0F172A]">Work Experience</h3>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      experience: [
                        ...data.experience,
                        { id: `exp-${Date.now()}`, company: '', role: '', dates: '', bullets: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Experience
                </button>
              </div>
              {data.experience.map((exp, idx) => (
                <div key={exp.id} className="space-y-2 rounded-2xl border border-slate-200 p-3.5">
                  <div className="flex justify-between">
                    <span className="text-xs font-bold text-muted">Experience #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setData({
                          ...data,
                          experience: data.experience.filter((x) => x.id !== exp.id),
                        })
                      }
                      className="text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={exp.role}
                      onChange={(e) =>
                        setData({
                          ...data,
                          experience: data.experience.map((x) =>
                            x.id === exp.id ? { ...x, role: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Job Title"
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) =>
                        setData({
                          ...data,
                          experience: data.experience.map((x) =>
                            x.id === exp.id ? { ...x, company: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Company"
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={exp.dates}
                      onChange={(e) =>
                        setData({
                          ...data,
                          experience: data.experience.map((x) =>
                            x.id === exp.id ? { ...x, dates: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="2023 – Present"
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={exp.bullets}
                    onChange={(e) =>
                      setData({
                        ...data,
                        experience: data.experience.map((x) =>
                          x.id === exp.id ? { ...x, bullets: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Key responsibilities & achievements (one per line)"
                    className="w-full rounded-lg border border-slate-200 p-2 text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'education' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-[#0F172A]">Education</h3>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      education: [
                        ...data.education,
                        { id: `edu-${Date.now()}`, school: '', degree: '', dates: '', score: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Education
                </button>
              </div>
              {data.education.map((edu) => (
                <div key={edu.id} className="grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 p-3.5 sm:grid-cols-2">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) =>
                      setData({
                        ...data,
                        education: data.education.map((x) =>
                          x.id === edu.id ? { ...x, degree: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Degree / Course"
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) =>
                      setData({
                        ...data,
                        education: data.education.map((x) =>
                          x.id === edu.id ? { ...x, school: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="University / School"
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={edu.dates}
                    onChange={(e) =>
                      setData({
                        ...data,
                        education: data.education.map((x) =>
                          x.id === edu.id ? { ...x, dates: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="2019 – 2023"
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={edu.score}
                    onChange={(e) =>
                      setData({
                        ...data,
                        education: data.education.map((x) =>
                          x.id === edu.id ? { ...x, score: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="CGPA / Percentage"
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'skills' && (
            <div className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F172A]">Skills</h3>
              <textarea
                rows={4}
                value={data.skills}
                onChange={(e) => setData({ ...data, skills: e.target.value })}
                placeholder="Comma-separated skills (e.g. React, TypeScript, Node.js)"
                className="w-full rounded-xl border border-slate-200 p-3 text-sm"
              />
            </div>
          )}

          {activeTab === 'projects' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold text-[#0F172A]">Projects</h3>
                <button
                  type="button"
                  onClick={() =>
                    setData({
                      ...data,
                      projects: [
                        ...data.projects,
                        { id: `proj-${Date.now()}`, name: '', tech: '', description: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Project
                </button>
              </div>
              {data.projects.map((p) => (
                <div key={p.id} className="space-y-2 rounded-2xl border border-slate-200 p-3.5">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={p.name}
                      onChange={(e) =>
                        setData({
                          ...data,
                          projects: data.projects.map((x) =>
                            x.id === p.id ? { ...x, name: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Project Name"
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={p.tech}
                      onChange={(e) =>
                        setData({
                          ...data,
                          projects: data.projects.map((x) =>
                            x.id === p.id ? { ...x, tech: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Technologies"
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={p.description}
                    onChange={(e) =>
                      setData({
                        ...data,
                        projects: data.projects.map((x) =>
                          x.id === p.id ? { ...x, description: e.target.value } : x
                        ),
                      })
                    }
                    placeholder="Project description"
                    className="w-full rounded-lg border border-slate-200 p-2 text-xs"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'templates' && (
            <div className="space-y-4">
              <h3 className="font-heading text-base font-bold text-[#0F172A]">Templates &amp; Accent</h3>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'ats-classic', label: 'ATS Classic' },
                    { id: 'modern-blue', label: 'Modern Blue' },
                    { id: 'corporate-navy', label: 'Corporate Navy' },
                    { id: 'minimal-grey', label: 'Minimal Grey' },
                  ] as const
                ).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setTemplate(tpl.id)}
                    className={`rounded-xl border p-3 text-left text-xs font-bold ${
                      template === tpl.id ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold">Accent Color:</span>
                {['#2563EB', '#0F172A', '#047857', '#6D28D9'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setAccentColor(c)}
                    className={`h-6 w-6 rounded-full border-2 ${
                      accentColor === c ? 'border-slate-900 scale-110' : 'border-slate-300'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'ats' && (
            <div className="space-y-3">
              <h3 className="font-heading text-base font-bold text-[#0F172A]">
                ATS Compatibility Check ({atsChecks.score}%)
              </h3>
              <div className="space-y-2">
                {atsChecks.checks.map((c) => (
                  <div
                    key={c.label}
                    className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs"
                  >
                    <span className="flex items-center gap-2 font-semibold">
                      {c.pass ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-500" />
                      )}
                      {c.label}
                    </span>
                    {!c.pass && (
                      <button
                        type="button"
                        onClick={() => setActiveTab(c.tab)}
                        className="font-bold text-[#2563EB] hover:underline"
                      >
                        Fix
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Live A4 Resume Preview */}
        <div className="border-t border-slate-200 bg-slate-100 p-4 lg:border-l lg:border-t-0 print:border-0 print:bg-white print:p-0">
          <div className="mx-auto max-w-[500px] rounded-xl bg-white p-6 text-[#0F172A] shadow-md print:max-w-none print:shadow-none">
            <div
              className={`border-b-2 pb-3 ${template === 'corporate-navy' ? 'bg-[#0F172A] -m-6 mb-4 p-6 text-white' : ''}`}
              style={{ borderColor: accentColor }}
            >
              <h2 className="font-heading text-xl font-extrabold">{data.name || 'Your Name'}</h2>
              <p
                className="text-xs font-bold"
                style={{ color: template === 'corporate-navy' ? '#93C5FD' : accentColor }}
              >
                {data.role}
              </p>
              <p className="mt-1 text-[11px] opacity-80">
                {[data.email, data.phone, data.location, data.linkedin].filter(Boolean).join(' • ')}
              </p>
            </div>

            {data.summary && (
              <div className="mt-4">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: accentColor }}>
                  Summary
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{data.summary}</p>
              </div>
            )}

            {data.experience.length > 0 && (
              <div className="mt-4">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: accentColor }}>
                  Experience
                </h4>
                <div className="mt-1.5 space-y-2.5">
                  {data.experience.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex justify-between text-xs font-bold">
                        <span>
                          {exp.role} {exp.company ? `— ${exp.company}` : ''}
                        </span>
                        <span className="text-slate-500">{exp.dates}</span>
                      </div>
                      <ul className="mt-1 list-disc pl-4 text-[11px] leading-relaxed text-slate-700">
                        {exp.bullets
                          .split('\n')
                          .filter((b) => b.trim())
                          .map((b, i) => (
                            <li key={i}>{b.replace(/^•\s*/, '')}</li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.education.length > 0 && (
              <div className="mt-4">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: accentColor }}>
                  Education
                </h4>
                <div className="mt-1 space-y-1">
                  {data.education.map((edu) => (
                    <div key={edu.id} className="flex justify-between text-[11px]">
                      <span>
                        <strong>{edu.degree}</strong> {edu.school ? `— ${edu.school}` : ''}
                      </span>
                      <span className="text-slate-500">
                        {[edu.score, edu.dates].filter(Boolean).join(' • ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {data.skills.trim() && (
              <div className="mt-4">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: accentColor }}>
                  Skills
                </h4>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-700">{data.skills}</p>
              </div>
            )}

            {data.projects.length > 0 && (
              <div className="mt-4">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: accentColor }}>
                  Projects
                </h4>
                <div className="mt-1 space-y-1.5">
                  {data.projects.map((p) => (
                    <div key={p.id} className="text-[11px]">
                      <strong>{p.name}</strong> {p.tech ? `(${p.tech})` : ''} — {p.description}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
