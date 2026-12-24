'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { PDFDocument } from 'pdf-lib';
import {
  Link as LinkIcon,
  Type,
  IndianRupee,
  Wifi,
  MessageCircle,
  Mail,
  Phone,
  Contact,
  Download,
  Upload,
  Trash2,
  RotateCcw,
} from 'lucide-react';

type QrType = 'url' | 'text' | 'upi' | 'wifi' | 'whatsapp' | 'email' | 'phone' | 'vcard';
type CenterTab = 'content' | 'style' | 'logo' | 'frame';

const QR_TYPES: { id: QrType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'url', label: 'Website URL', icon: LinkIcon },
  { id: 'upi', label: 'UPI Payment', icon: IndianRupee },
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'vcard', label: 'vCard', icon: Contact },
  { id: 'text', label: 'Plain Text', icon: Type },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'phone', label: 'Phone', icon: Phone },
];

const TEMPLATES = [
  { name: 'Classic', fg: '#0F172A', bg: '#FFFFFF' },
  { name: 'Corporate Blue', fg: '#2563EB', bg: '#FFFFFF' },
  { name: 'Luxury Gold', fg: '#B45309', bg: '#FFFBEB' },
  { name: 'Modern Purple', fg: '#6D28D9', bg: '#F5F3FF' },
  { name: 'Emerald', fg: '#047857', bg: '#ECFDF5' },
  { name: 'Dark Mode', fg: '#22D3EE', bg: '#0F172A' },
];

const FRAME_PRESETS = [
  { id: 'none', label: 'No Frame', caption: '' },
  { id: 'scan-me', label: 'Scan Me', caption: 'SCAN ME' },
  { id: 'scan-pay', label: 'Scan to Pay', caption: 'SCAN TO PAY' },
  { id: 'menu', label: 'Menu', caption: 'SCAN FOR MENU' },
  { id: 'whatsapp', label: 'WhatsApp', caption: 'CHAT ON WHATSAPP' },
];

export function QrCodeStudio() {
  const [qrType, setQrType] = useState<QrType>('url');
  const [centerTab, setCenterTab] = useState<CenterTab>('content');

  // Content fields
  const [urlVal, setUrlVal] = useState('https://dailytoolstation.com');
  const [textVal, setTextVal] = useState('Hello from DailyToolStation!');
  const [upiId, setUpiId] = useState('');
  const [upiName, setUpiName] = useState('');
  const [upiAmount, setUpiAmount] = useState('');
  const [upiNote, setUpiNote] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [wifiEnc, setWifiEnc] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [waPhone, setWaPhone] = useState('');
  const [waMsg, setWaMsg] = useState('');
  const [emailTo, setEmailTo] = useState('');
  const [emailSubj, setEmailSubj] = useState('');
  const [phoneNum, setPhoneNum] = useState('');
  const [vcName, setVcName] = useState('');
  const [vcPhone, setVcPhone] = useState('');
  const [vcEmail, setVcEmail] = useState('');
  const [vcOrg, setVcOrg] = useState('');

  // Style & Logo & Frame
  const [fgColor, setFgColor] = useState('#0F172A');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [ecc, setEcc] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [exportSize, setExportSize] = useState<number>(1024);
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [logoSizePct, setLogoSizePct] = useState<number>(22);
  const [frameId, setFrameId] = useState<string>('none');
  const [frameCaption, setFrameCaption] = useState<string>('');
  const [filename, setFilename] = useState<string>('dailytoolstation-qr');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);

  const payload = useMemo(() => {
    switch (qrType) {
      case 'url':
        return urlVal.trim() || 'https://dailytoolstation.com';
      case 'text':
        return textVal.trim() || 'DailyToolStation';
      case 'upi': {
        const params = new URLSearchParams();
        params.set('pa', upiId.trim() || 'merchant@upi');
        if (upiName.trim()) params.set('pn', upiName.trim());
        if (upiAmount.trim()) params.set('am', upiAmount.trim());
        params.set('cu', 'INR');
        if (upiNote.trim()) params.set('tn', upiNote.trim());
        return `upi://pay?${params.toString()}`;
      }
      case 'wifi':
        return `WIFI:T:${wifiEnc};S:${wifiSsid};P:${wifiEnc === 'nopass' ? '' : wifiPass};;`;
      case 'whatsapp': {
        const clean = waPhone.replace(/\D/g, '');
        return `https://wa.me/${clean}${waMsg.trim() ? `?text=${encodeURIComponent(waMsg.trim())}` : ''}`;
      }
      case 'email':
        return `mailto:${emailTo.trim()}${emailSubj.trim() ? `?subject=${encodeURIComponent(emailSubj.trim())}` : ''}`;
      case 'phone':
        return `tel:${phoneNum.trim()}`;
      case 'vcard':
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${vcName}\nORG:${vcOrg}\nTEL:${vcPhone}\nEMAIL:${vcEmail}\nEND:VCARD`;
    }
  }, [
    qrType,
    urlVal,
    textVal,
    upiId,
    upiName,
    upiAmount,
    upiNote,
    wifiSsid,
    wifiPass,
    wifiEnc,
    waPhone,
    waMsg,
    emailTo,
    emailSubj,
    phoneNum,
    vcName,
    vcPhone,
    vcEmail,
    vcOrg,
  ]);

  // Render QR to preview canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const effectiveEcc = logoUrl ? 'H' : ecc;
    QRCode.toCanvas(
      canvas,
      payload,
      {
        width: 320,
        margin: 2,
        errorCorrectionLevel: effectiveEcc,
        color: { dark: fgColor, light: bgColor },
      },
      (err) => {
        if (err || !logoUrl || !logoImgRef.current) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const logoDim = Math.round((canvas.width * logoSizePct) / 100);
        const x = (canvas.width - logoDim) / 2;
        const y = (canvas.height - logoDim) / 2;
        ctx.fillStyle = bgColor;
        ctx.fillRect(x - 4, y - 4, logoDim + 8, logoDim + 8);
        ctx.drawImage(logoImgRef.current, x, y, logoDim, logoDim);
      }
    );
  }, [payload, fgColor, bgColor, ecc, logoUrl, logoSizePct]);

  const handleDownloadRaster = async (fmt: 'image/png' | 'image/jpeg') => {
    const out = document.createElement('canvas');
    const effectiveEcc = logoUrl ? 'H' : ecc;
    await QRCode.toCanvas(out, payload, {
      width: exportSize,
      margin: 2,
      errorCorrectionLevel: effectiveEcc,
      color: { dark: fgColor, light: bgColor },
    });
    if (logoUrl && logoImgRef.current) {
      const ctx = out.getContext('2d');
      if (ctx) {
        const logoDim = Math.round((out.width * logoSizePct) / 100);
        const x = (out.width - logoDim) / 2;
        const y = (out.height - logoDim) / 2;
        ctx.fillStyle = bgColor;
        ctx.fillRect(x - 8, y - 8, logoDim + 16, logoDim + 16);
        ctx.drawImage(logoImgRef.current, x, y, logoDim, logoDim);
      }
    }
    const blob = await new Promise<Blob | null>((r) => out.toBlob(r, fmt, 0.95));
    if (!blob) return;
    const ext = fmt === 'image/png' ? 'png' : 'jpg';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename || 'qr-code'}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSvg = async () => {
    const svg = await QRCode.toString(payload, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: logoUrl ? 'H' : ecc,
      color: { dark: fgColor, light: bgColor },
    });
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename || 'qr-code'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = async () => {
    const out = document.createElement('canvas');
    await QRCode.toCanvas(out, payload, {
      width: 1024,
      margin: 2,
      errorCorrectionLevel: logoUrl ? 'H' : ecc,
      color: { dark: fgColor, light: bgColor },
    });
    const pngBlob = await new Promise<Blob | null>((r) => out.toBlob(r, 'image/png'));
    if (!pngBlob) return;
    const pdfDoc = await PDFDocument.create();
    const embedded = await pdfDoc.embedPng(await pngBlob.arrayBuffer());
    const page = pdfDoc.addPage([400, 400]);
    page.drawImage(embedded, { x: 20, y: 20, width: 360, height: 360 });
    const bytes = await pdfDoc.save();
    const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename || 'qr-code'}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1440px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-950">
      <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr_360px]">
        {/* Left Panel: QR Code Types */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-200 bg-slate-50/70 p-3 lg:flex-col lg:border-b-0 lg:border-r dark:border-slate-800 dark:bg-slate-900/60">
          {QR_TYPES.map((t) => {
            const Icon = t.icon;
            const active = qrType === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setQrType(t.id);
                  setCenterTab('content');
                }}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Center Panel: Content & Design */}
        <div className="p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
            <div className="flex gap-1.5">
              {(
                [
                  { id: 'content', label: 'Content' },
                  { id: 'style', label: 'Colors & Templates' },
                  { id: 'logo', label: 'Logo' },
                  { id: 'frame', label: 'Frame' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCenterTab(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    centerTab === tab.id
                      ? 'bg-blue-50 text-[#2563EB]'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setFgColor('#0F172A');
                setBgColor('#FFFFFF');
                setLogoUrl('');
                setFrameId('none');
                setFrameCaption('');
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#2563EB]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Design</span>
            </button>
          </div>

          {centerTab === 'content' && (
            <div className="space-y-4">
              {qrType === 'url' && (
                <div>
                  <label className="text-xs font-bold text-[#0F172A] dark:text-white">Website URL</label>
                  <input
                    type="url"
                    value={urlVal}
                    onChange={(e) => setUrlVal(e.target.value)}
                    placeholder="https://example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}

              {qrType === 'text' && (
                <div>
                  <label className="text-xs font-bold text-[#0F172A] dark:text-white">Plain Text</label>
                  <textarea
                    rows={4}
                    value={textVal}
                    onChange={(e) => setTextVal(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
              )}

              {qrType === 'upi' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold">UPI ID (VPA) *</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Payee / Business Name</label>
                    <input
                      type="text"
                      value={upiName}
                      onChange={(e) => setUpiName(e.target.value)}
                      placeholder="DailyToolStation"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Amount (INR, optional)</label>
                    <input
                      type="number"
                      min={1}
                      value={upiAmount}
                      onChange={(e) => setUpiAmount(e.target.value)}
                      placeholder="500"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold">Payment Note</label>
                    <input
                      type="text"
                      value={upiNote}
                      onChange={(e) => setUpiNote(e.target.value)}
                      placeholder="Order payment"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              {qrType === 'wifi' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold">Network Name (SSID)</label>
                    <input
                      type="text"
                      value={wifiSsid}
                      onChange={(e) => setWifiSsid(e.target.value)}
                      placeholder="MyHomeWiFi"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Encryption</label>
                    <select
                      value={wifiEnc}
                      onChange={(e) => setWifiEnc(e.target.value as 'WPA' | 'WEP' | 'nopass')}
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="WPA">WPA / WPA2</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">Open (No Password)</option>
                    </select>
                  </div>
                  {wifiEnc !== 'nopass' && (
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold">Password</label>
                      <input
                        type="text"
                        value={wifiPass}
                        onChange={(e) => setWifiPass(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>
              )}

              {qrType === 'whatsapp' && (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold">WhatsApp Number (with country code)</label>
                    <input
                      type="text"
                      value={waPhone}
                      onChange={(e) => setWaPhone(e.target.value)}
                      placeholder="+919876543210"
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold">Pre-filled Message</label>
                    <textarea
                      rows={3}
                      value={waMsg}
                      onChange={(e) => setWaMsg(e.target.value)}
                      placeholder="Hi, I would like to know more..."
                      className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              {qrType === 'email' && (
                <div className="space-y-3">
                  <input
                    type="email"
                    value={emailTo}
                    onChange={(e) => setEmailTo(e.target.value)}
                    placeholder="contact@example.com"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={emailSubj}
                    onChange={(e) => setEmailSubj(e.target.value)}
                    placeholder="Email Subject"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              )}

              {qrType === 'phone' && (
                <input
                  type="tel"
                  value={phoneNum}
                  onChange={(e) => setPhoneNum(e.target.value)}
                  placeholder="+1 555 123 4567"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              )}

              {qrType === 'vcard' && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={vcName}
                    onChange={(e) => setVcName(e.target.value)}
                    placeholder="Full Name"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={vcOrg}
                    onChange={(e) => setVcOrg(e.target.value)}
                    placeholder="Company / Role"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    value={vcPhone}
                    onChange={(e) => setVcPhone(e.target.value)}
                    placeholder="Phone Number"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    type="email"
                    value={vcEmail}
                    onChange={(e) => setVcEmail(e.target.value)}
                    placeholder="Email Address"
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>
          )}

          {centerTab === 'style' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-[#0F172A]">Ready-Made Templates</label>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.name}
                      type="button"
                      onClick={() => {
                        setFgColor(tpl.fg);
                        setBgColor(tpl.bg);
                      }}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5 text-left text-xs font-semibold hover:border-[#2563EB]"
                    >
                      <span
                        className="h-5 w-5 shrink-0 rounded-md border border-slate-300"
                        style={{ backgroundColor: tpl.fg }}
                      />
                      <span>{tpl.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold">Foreground Color</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="h-9 w-10 cursor-pointer rounded"
                    />
                    <input
                      type="text"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold">Background Color</label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="h-9 w-10 cursor-pointer rounded"
                    />
                    <input
                      type="text"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold">Error Correction</label>
                <div className="mt-1 grid grid-cols-4 gap-1.5">
                  {(['L', 'M', 'Q', 'H'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setEcc(lvl)}
                      className={`rounded-lg border py-1.5 text-xs font-bold ${
                        ecc === lvl ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {centerTab === 'logo' && (
            <div className="space-y-4">
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const url = URL.createObjectURL(f);
                  const img = new window.Image();
                  img.onload = () => {
                    logoImgRef.current = img;
                    setLogoUrl(url);
                  };
                  img.src = url;
                }}
                className="hidden"
              />
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1D4ED8]"
                >
                  <Upload className="h-4 w-4" />
                  <span>Upload Brand Logo</span>
                </button>
                {logoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(logoUrl);
                      logoImgRef.current = null;
                      setLogoUrl('');
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
              {logoUrl && (
                <div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Logo Size</span>
                    <span>{logoSizePct}%</span>
                  </div>
                  <input
                    type="range"
                    min={14}
                    max={28}
                    value={logoSizePct}
                    onChange={(e) => setLogoSizePct(Number(e.target.value))}
                    className="w-full accent-[#2563EB]"
                  />
                </div>
              )}
            </div>
          )}

          {centerTab === 'frame' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {FRAME_PRESETS.map((fr) => (
                  <button
                    key={fr.id}
                    type="button"
                    onClick={() => {
                      setFrameId(fr.id);
                      setFrameCaption(fr.caption);
                    }}
                    className={`rounded-xl border py-2 text-xs font-bold ${
                      frameId === fr.id
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {fr.label}
                  </button>
                ))}
              </div>
              {frameId !== 'none' && (
                <div>
                  <label className="text-xs font-bold">Frame Caption</label>
                  <input
                    type="text"
                    value={frameCaption}
                    onChange={(e) => setFrameCaption(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Panel: Live Preview & Export */}
        <div className="flex flex-col items-center justify-between border-t border-slate-200 bg-[#F8FAFF] p-5 lg:border-l lg:border-t-0 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col items-center">
            <div className="overflow-hidden rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-md">
              <canvas ref={canvasRef} className="h-[240px] w-[240px]" />
              {frameId !== 'none' && frameCaption && (
                <div
                  className="mt-2 rounded-lg py-1.5 text-center text-xs font-extrabold tracking-wider text-white"
                  style={{ backgroundColor: fgColor }}
                >
                  {frameCaption}
                </div>
              )}
            </div>
            <p className="mt-3 text-xs font-semibold text-muted">
              Resolution: {exportSize}&times;{exportSize} px
            </p>
          </div>

          <div className="mt-6 w-full space-y-3">
            <div className="grid grid-cols-3 gap-1.5">
              {[512, 1024, 2048].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setExportSize(sz)}
                  className={`rounded-lg border py-1 text-xs font-bold ${
                    exportSize === sz ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]' : 'border-slate-200 bg-white'
                  }`}
                >
                  {sz}px
                </button>
              ))}
            </div>

            <input
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="Filename"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold"
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDownloadRaster('image/png')}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] py-2.5 text-xs font-bold text-white shadow-md"
              >
                <Download className="h-3.5 w-3.5" /> PNG
              </button>
              <button
                type="button"
                onClick={() => handleDownloadRaster('image/jpeg')}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0F172A] py-2.5 text-xs font-bold text-white"
              >
                <Download className="h-3.5 w-3.5" /> JPG
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" /> SVG
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" /> PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
