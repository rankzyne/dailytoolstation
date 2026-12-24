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
import { ImageCompressorLanding } from '@/components/tools/ImageCompressorLanding';
import { ImageResizerLanding } from '@/components/tools/ImageResizerLanding';
import { BackgroundRemoverLanding } from '@/components/tools/BackgroundRemoverLanding';
import { MergePdfLanding } from '@/components/tools/MergePdfLanding';
import { CompressPdfLanding } from '@/components/tools/CompressPdfLanding';
import { ImageToPdfLanding } from '@/components/tools/ImageToPdfLanding';
import { PdfToImageLanding } from '@/components/tools/PdfToImageLanding';
import { PassportPhotoLanding } from '@/components/tools/PassportPhotoLanding';
import { QrCodeLanding } from '@/components/tools/QrCodeLanding';
import { ResumeBuilderLanding } from '@/components/tools/ResumeBuilderLanding';
import { ImageConverterLanding } from '@/components/tools/ImageConverterLanding';
import { SignatureResizerLanding } from '@/components/tools/SignatureResizerLanding';
import { WordCounterLanding } from '@/components/tools/WordCounterLanding';
import { WatermarkRemoverLanding } from '@/components/tools/WatermarkRemoverLanding';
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
import { SplitPdfTool } from '@/components/tools/SplitPdfTool';
import { AgeCalculatorTool } from '@/components/tools/AgeCalculatorTool';
import { EmiCalculatorTool } from '@/components/tools/EmiCalculatorTool';
import { GstCalculatorTool } from '@/components/tools/GstCalculatorTool';
import { JsonFormatterTool } from '@/components/tools/JsonFormatterTool';
import { WordCounterTool } from '@/components/tools/WordCounterTool';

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
    case 'split-pdf':
      return <SplitPdfTool />;
    case 'age-calculator':
      return <AgeCalculatorTool />;
    case 'emi-calculator':
      return <EmiCalculatorTool />;
    case 'gst-calculator':
      return <GstCalculatorTool />;
    case 'json-formatter':
      return <JsonFormatterTool />;
    case 'word-counter':
      return <WordCounterTool />;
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
  const relatedTools = TOOLS.filter(
    (t) => t.available && t.id !== tool.id && t.category === tool.category
  ).slice(0, 3);

  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `${tool.name} – ${SITE_NAME}`,
    url: `${SITE_URL}/tools/${tool.id}`,
    description: tool.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'All Tools', item: `${SITE_URL}/tools` },
      { '@type': 'ListItem', position: 3, name: tool.name, item: `${SITE_URL}/tools/${tool.id}` },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-body dark:bg-slate-950 dark:text-slate-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <Header />

      <main className="flex-1 py-8 sm:py-10">
        <div
          className={`mx-auto px-4 sm:px-6 lg:px-8 ${
            slug === 'image-compressor' ||
            slug === 'image-resizer' ||
            slug === 'background-remover' ||
            slug === 'merge-pdf' ||
            slug === 'compress-pdf' ||
            slug === 'image-to-pdf' ||
            slug === 'pdf-to-image' ||
            slug === 'passport-photo-maker' ||
            slug === 'qr-code-generator' ||
            slug === 'resume-builder' ||
            slug === 'image-converter' ||
            slug === 'signature-resizer' ||
            slug === 'word-counter' ||
            slug === 'watermark-remover'
              ? 'max-w-[1400px]'
              : 'max-w-5xl'
          }`}
        >
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-muted">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span>/</span>
            <Link href="/tools" className="hover:text-primary">All Tools</Link>
            <span>/</span>
            <span className="text-[#0F172A] dark:text-white">{tool.name}</span>
          </nav>

          {slug !== 'image-compressor' &&
            slug !== 'image-resizer' &&
            slug !== 'background-remover' &&
            slug !== 'merge-pdf' &&
            slug !== 'compress-pdf' &&
            slug !== 'image-to-pdf' &&
            slug !== 'pdf-to-image' &&
            slug !== 'passport-photo-maker' &&
            slug !== 'qr-code-generator' &&
            slug !== 'resume-builder' &&
            slug !== 'image-converter' &&
            slug !== 'signature-resizer' &&
            slug !== 'word-counter' &&
            slug !== 'watermark-remover' && (
            <>
              <Link
                href="/tools"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary-hover dark:text-blue-400"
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
            </>
          )}

          <div className="mt-8">
            {slug === 'image-compressor' ? (
              <ImageCompressorLanding />
            ) : slug === 'image-resizer' ? (
              <ImageResizerLanding />
            ) : slug === 'background-remover' ? (
              <BackgroundRemoverLanding />
            ) : slug === 'merge-pdf' ? (
              <MergePdfLanding />
            ) : slug === 'compress-pdf' ? (
              <CompressPdfLanding />
            ) : slug === 'image-to-pdf' ? (
              <ImageToPdfLanding />
            ) : slug === 'pdf-to-image' ? (
              <PdfToImageLanding />
            ) : slug === 'passport-photo-maker' ? (
              <PassportPhotoLanding />
            ) : slug === 'qr-code-generator' ? (
              <QrCodeLanding />
            ) : slug === 'resume-builder' ? (
              <ResumeBuilderLanding />
            ) : slug === 'image-converter' ? (
              <ImageConverterLanding />
            ) : slug === 'signature-resizer' ? (
              <SignatureResizerLanding />
            ) : slug === 'word-counter' ? (
              <WordCounterLanding />
            ) : slug === 'watermark-remover' ? (
              <WatermarkRemoverLanding />
            ) : (
              toolComponent
            )}
          </div>

          {/* Rich SEO Content & FAQs (for standard tool pages) */}
          {slug !== 'image-compressor' &&
            slug !== 'image-resizer' &&
            slug !== 'background-remover' &&
            slug !== 'merge-pdf' &&
            slug !== 'compress-pdf' &&
            slug !== 'image-to-pdf' &&
            slug !== 'pdf-to-image' &&
            slug !== 'passport-photo-maker' &&
            slug !== 'qr-code-generator' &&
            slug !== 'resume-builder' &&
            slug !== 'image-converter' &&
            slug !== 'signature-resizer' &&
            slug !== 'word-counter' &&
            slug !== 'watermark-remover' && (
            <section className="mt-14 space-y-8 border-t border-slate-200 pt-10 dark:border-slate-800">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <div>
                <h2 className="font-heading text-xl font-bold text-[#0F172A] dark:text-white">
                  How to Use {tool.name}
                </h2>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-body dark:text-slate-300">
                  <li>Upload your file or enter your details in the workspace above.</li>
                  <li>Adjust any available settings such as dimensions, quality, or format.</li>
                  <li>Preview the result and click Download to save it directly to your device.</li>
                </ol>
              </div>

              <div>
                <h2 className="font-heading text-xl font-bold text-[#0F172A] dark:text-white">
                  Privacy &amp; Key Benefits
                </h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-body dark:text-slate-300">
                  <li>Runs 100% locally in your browser—your files are never uploaded to our servers.</li>
                  <li>Free to use with no compulsory registration or watermarks.</li>
                  <li>Works smoothly on desktop, tablet, and mobile browsers.</li>
                </ul>
              </div>
            </div>

            {relatedTools.length > 0 && (
              <div>
                <h2 className="font-heading text-xl font-bold text-[#0F172A] dark:text-white">
                  Related {tool.categoryLabel}
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {relatedTools.map((rel) => (
                    <Link
                      key={rel.id}
                      href={`/tools/${rel.id}`}
                      className="rounded-xl border border-slate-200 p-4 transition-colors hover:border-primary/40 hover:bg-surface-blue/40 dark:border-slate-800 dark:hover:bg-slate-900"
                    >
                      <h3 className="font-heading text-sm font-bold text-[#0F172A] dark:text-white">
                        {rel.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted">{rel.description}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
