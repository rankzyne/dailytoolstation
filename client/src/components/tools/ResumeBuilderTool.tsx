'use client';

import React from 'react';
import dynamic from 'next/dynamic';

const ResumeStudio = dynamic(
  () => import('./resume-builder/ResumeStudio').then((m) => m.ResumeStudio),
  { ssr: false }
);

export function ResumeBuilderTool() {
  return <ResumeStudio />;
}
