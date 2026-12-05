import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  ),
  title: 'Koushik Mondal — Senior Software Engineer & Frontend Architect',
  description:
    'Interactive AI-builder book portfolio of Koushik Mondal, Senior Software Engineer & Frontend Architect with 4+ years of experience designing scalable React and Next.js enterprise platforms.',
  openGraph: {
    title: 'Koushik Mondal — Senior Software Engineer & Frontend Architect',
    description:
      'Interactive AI-builder book portfolio showcasing 4+ years of scalable React, Next.js, and Space Cloud UI engineering.',
    images: [
      {
        url: '/avatar.jpg',
        width: 1024,
        height: 1024,
        alt: 'Koushik Mondal Portrait',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Koushik Mondal — Senior Software Engineer & Frontend Architect',
    description:
      'Interactive AI-builder book portfolio of Koushik Mondal (4+ years experience).',
    images: ['/avatar.jpg'],
  },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" data-theme="obsidian-emerald" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-primary-bg text-text-primary selection:bg-accent/30 selection:text-text-primary">
        {children}
      </body>
    </html>
  );
}
