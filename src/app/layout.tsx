import type { Metadata } from 'next';
import './globals.css';
import { TopProgressBar } from '@/components/layout/TopProgressBar';

export const metadata: Metadata = {
  title: 'FEBI — Fakultas Ekonomi dan Bisnis Islam',
  description:
    'Portal resmi Fakultas Ekonomi dan Bisnis Islam (FEBI). Informasi program studi, direktori dosen, kalender akademik, repositori dokumen, dan berita fakultas.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white text-febi-ink antialiased">
        <TopProgressBar />
        {children}
      </body>
    </html>
  );
}
