'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const WordCounterStudio = dynamic(
  () => import('./word-counter/WordCounterStudio').then((m) => m.WordCounterStudio),
  { ssr: false }
);

export function WordCounterTool() {
  return <WordCounterStudio />;
}
