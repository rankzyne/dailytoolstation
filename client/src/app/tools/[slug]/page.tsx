import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { TOOLS } from '@/data/tools';
import { SITE_NAME, SITE_URL } from '@/config/site';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ImageCompressorTool } from '@/components/tools/ImageCompressorTool';
import { ImageResizerTool } from '@/components/tools/ImageResizerTool';
import { ImageConverterTool } from '@/components/tools/ImageConverterTool';
import { QrCodeGeneratorTool } from '@/components/tools/QrCodeGeneratorTool';
import { MergePdfTool } from '@/components/tools/MergePdfTool';
import { ImageToPdfTool } from '@/components/tools/ImageToPdfTool';
import { BackgroundRemoverTool } from '@/components/tools/BackgroundRemoverTool';
import { CompressPdfTool } from '@/components/tools/CompressPdfTool';
import { PdfToImageTool } from '@/components/tools/PdfToImageTool';
import { PassportPhotoMakerTool } from '@/components/tools/PassportPhotoMakerTool';
import { ResumeBuilderTool } from '@/components/tools/ResumeBuilderTool';
import { SignatureResizerTool } from '@/components/tools/SignatureResizerTool';

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return TOOLS.filter((t) => t.available).map((tool) => ({
    slug: tool.id,
  }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.id === slug);
  if (!tool) return { title: `Tool Not Found – ${SITE_NAME}` };

  const canonicalPath = `/tools/${tool.id}`;

  return {
    title: `${tool.name} – Free Online Tool | ${SITE_NAME}`,
    description: tool.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${tool.name} – Free Online Tool | ${SITE_NAME}`,
      description: tool.description,
      url: `${SITE_URL}${canonicalPath}`,
      siteName: SITE_NAME,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${tool.name} – Free Online Tool | ${SITE_NAME}`,
      description: tool.description,
    },
  };
}

function renderToolComponent(slug: string) {
  switch (slug) {
    case 'image-compressor':
      return <ImageCompressorTool />;
    case 'image-resizer':
      return <ImageResizerTool />;
    case 'image-converter':
      return <ImageConverterTool />;
    case 'qr-code-generator':
      return <QrCodeGeneratorTool />;
    case 'merge-pdf':
      return <MergePdfTool />;
    case 'image-to-pdf':
      return <ImageToPdfTool />;
    case 'background-remover':
      return <BackgroundRemoverTool />;
    case 'compress-pdf':
      return <CompressPdfTool />;
    case 'pdf-to-image':
      return <PdfToImageTool />;
    case 'passport-photo-maker':
      return <PassportPhotoMakerTool />;
    case 'resume-builder':
      return <ResumeBuilderTool />;
    case 'signature-resizer':
      return <SignatureResizerTool />;
    default:
      return null;
  }
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = TOOLS.find((t) => t.id === slug);

  if (!tool || !tool.available) {
    notFound();
  }

  const toolComponent = renderToolComponent(slug);

  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <Header />

      <main className="flex-1 py-8 sm:py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover dark:text-blue-400"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Tools</span>
          </Link>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
            <div>
              <span className="inline-block rounded-full bg-surface-blue px-3 py-1 text-xs font-semibold text-primary dark:bg-blue-950/50 dark:text-blue-400">
                {tool.categoryLabel}
              </span>
              <h1 className="mt-2 font-heading text-2xl font-extrabold text-[#0B1120] sm:text-3xl dark:text-white">
                {tool.name}
              </h1>
              <p className="mt-1 text-sm text-muted sm:text-base dark:text-slate-400">
                {tool.description}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              <span>100% Browser-Side &amp; Private</span>
            </div>
          </div>

          <div className="mt-8">{toolComponent}</div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
