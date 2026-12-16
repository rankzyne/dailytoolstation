import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'ToolNest – All Your Everyday Tools. One Destination.',
  description:
    'All Your Everyday Tools. One Destination. Discover free online tools for PDF files, images, documents and everyday digital tasks.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'ToolNest – Free Online PDF, Image & Digital Tools',
    description:
      'Discover free online tools for PDF files, images, documents and everyday digital tasks. Fast, simple and easy to use.',
    url: siteUrl,
    siteName: 'ToolNest',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ToolNest – Free Online PDF, Image & Digital Tools',
    description:
      'Discover free online tools for PDF files, images, documents and everyday digital tasks. Fast, simple and easy to use.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`} suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
