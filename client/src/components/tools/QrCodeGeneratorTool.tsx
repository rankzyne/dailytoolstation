'use client';

import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';

export function QrCodeGeneratorTool() {
  const [text, setText] = useState('https://toolnest.app');
  const [size, setSize] = useState(512);
  const [fgColor, setFgColor] = useState('#0B1120');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    let active = true;
    const value = text.trim() || 'https://toolnest.app';
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        // Ignore invalid input errors
      });
    return () => {
      active = false;
    };
  }, [text, size, fgColor, bgColor]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-heading dark:text-white">
            URL or Text
          </label>
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter website URL, text, phone number, or email..."
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-muted">
              Size (px)
            </label>
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-heading focus:border-primary focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value={256}>256 &times; 256</option>
              <option value={512}>512 &times; 512</option>
              <option value={1024}>1024 &times; 1024</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-muted">
              QR Color
            </label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-muted">
              Background
            </label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900/60">
        {qrDataUrl && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrDataUrl}
              alt="Generated QR Code"
              className="h-52 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-sm"
            />
            <a
              href={qrDataUrl}
              download="toolnest-qrcode.png"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-primary-hover"
            >
              <Download className="h-4 w-4" />
              <span>Download QR Code (PNG)</span>
            </a>
          </>
        )}
      </div>
    </div>
  );
}
