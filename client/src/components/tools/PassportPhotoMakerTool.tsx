'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Upload, Camera, X, RefreshCw, Check } from 'lucide-react';

const PassportPhotoStudio = dynamic(
  () => import('./passport-photo/PassportPhotoStudio').then((m) => m.PassportPhotoStudio),
  { ssr: false }
);

export function PassportPhotoMakerTool({
  customEmptyState,
}: {
  customEmptyState?: (
    openFilePicker: () => void,
    handleDrop: (e: React.DragEvent) => void,
    openCamera: () => void
  ) => React.ReactNode;
} = {}) {
  const [file, setFile] = useState<File | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [cameraOpen, setCameraOpen] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [capturedUrl, setCapturedUrl] = useState<string>('');
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [countdown, setCountdown] = useState<number>(0);
  const [timerSec, setTimerSec] = useState<0 | 3 | 5>(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode: 'user' | 'environment') => {
      stopStream();
      setErrorMsg('');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setErrorMsg('Camera access is not supported in this browser or requires HTTPS.');
        setCameraOpen(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setErrorMsg('Camera permission denied or camera unavailable. Please upload a photo instead.');
        setCameraOpen(false);
      }
    },
    [stopStream]
  );

  useEffect(() => {
    if (cameraOpen && !capturedUrl) {
      startCamera(facingMode);
    }
    return () => {
      if (!cameraOpen) stopStream();
    };
  }, [cameraOpen, facingMode, capturedUrl, startCamera, stopStream]);

  useEffect(() => {
    return () => {
      stopStream();
      if (capturedUrl) URL.revokeObjectURL(capturedUrl);
    };
  }, [stopStream, capturedUrl]);

  const openFilePicker = () => fileInputRef.current?.click();
  const openCamera = () => {
    setCapturedUrl('');
    setCapturedBlob(null);
    setCameraOpen(true);
  };

  const captureFrame = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setCapturedBlob(blob);
        setCapturedUrl(URL.createObjectURL(blob));
        stopStream();
      },
      'image/jpeg',
      0.94
    );
  };

  const handleCaptureClick = () => {
    if (timerSec === 0) {
      captureFrame();
      return;
    }
    setCountdown(timerSec);
    const iv = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(iv);
          captureFrame();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  };

  const handleSelected = (fileList: FileList | null) => {
    setErrorMsg('');
    const selected = fileList?.[0];
    if (!selected || !selected.type.startsWith('image/')) {
      setErrorMsg('Please select a valid portrait image (JPG, PNG, or WebP).');
      return;
    }
    setFile(selected);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    handleSelected(e.dataTransfer.files);
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          handleSelected(e.target.files);
          e.target.value = '';
        }}
        className="hidden"
      />
      {errorMsg && (
        <div className="mx-auto max-w-[1440px] rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {!file ? (
        customEmptyState ? (
          customEmptyState(openFilePicker, handleDrop, openCamera)
        ) : (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={openFilePicker}
            className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center transition-colors hover:border-primary hover:bg-surface-blue/40 dark:border-slate-700 dark:bg-slate-900/50"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Upload className="h-6 w-6" />
            </div>
            <p className="font-heading text-base font-bold text-heading dark:text-white">
              Click or drag &amp; drop your portrait photo
            </p>
            <p className="mt-1 text-xs text-muted">
              Supports JPG, PNG, WebP &bull; Country presets, AI background &amp; print sheets
            </p>
          </div>
        )
      ) : (
        <PassportPhotoStudio initialFile={file} onResetAll={() => setFile(null)} />
      )}

      {/* Live Camera Capture Modal */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4">
          <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <span className="font-heading text-sm font-bold text-[#0F172A] dark:text-white">
                Take Live Passport Photo
              </span>
              <button
                type="button"
                onClick={() => {
                  stopStream();
                  setCameraOpen(false);
                }}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-black">
              {capturedUrl ? (
                <img src={capturedUrl} alt="Captured" className="h-full w-full object-contain" />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`h-full w-full object-cover ${facingMode === 'user' ? '-scale-x-100' : ''}`}
                  />
                  {/* Face Alignment Guides */}
                  <svg
                    viewBox="0 0 100 100"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    preserveAspectRatio="none"
                  >
                    <ellipse
                      cx="50"
                      cy="48"
                      rx="18"
                      ry="28"
                      fill="none"
                      stroke="#22D3EE"
                      strokeWidth="0.7"
                      strokeDasharray="3 2"
                    />
                    <line x1="0" y1="45" x2="100" y2="45" stroke="#22D3EE" strokeWidth="0.4" strokeDasharray="2 2" />
                  </svg>
                  {countdown > 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-6xl font-extrabold text-white">
                      {countdown}
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 dark:border-slate-800">
              {!capturedUrl ? (
                <>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Switch Camera</span>
                    </button>
                    <select
                      value={timerSec}
                      onChange={(e) => setTimerSec(Number(e.target.value) as 0 | 3 | 5)}
                      className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold"
                    >
                      <option value={0}>Timer: Off</option>
                      <option value={3}>3s Timer</option>
                      <option value={5}>5s Timer</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleCaptureClick}
                    disabled={countdown > 0}
                    className="inline-flex items-center gap-2 rounded-full bg-[#2563EB] px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#1D4ED8]"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Capture Photo</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(capturedUrl);
                      setCapturedUrl('');
                      setCapturedBlob(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retake</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!capturedBlob) return;
                      const capturedFile = new File([capturedBlob], `live-passport-${Date.now()}.jpg`, {
                        type: 'image/jpeg',
                      });
                      setCameraOpen(false);
                      setFile(capturedFile);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-emerald-700"
                  >
                    <Check className="h-4 w-4" />
                    <span>Use Photo</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
