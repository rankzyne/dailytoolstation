'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const QrCodeStudio = dynamic(
  () => import('./qr-code/QrCodeStudio').then((m) => m.QrCodeStudio),
  { ssr: false }
);

export function QrCodeGeneratorTool() {
  return <QrCodeStudio />;
}
