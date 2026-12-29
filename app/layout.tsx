import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const mona = localFont({
  src: './fonts/mona-sans.woff2',
  weight: '200 900',
  variable: '--font-mona',
  declarations: [{ prop: 'font-stretch', value: '75% 125%' }],
});

const title = 'Kent Vincent Butaya | Full-Stack Developer';
const description =
  'Full-stack developer in Cagayan de Oro, PH. React, Next.js, Supabase, PostgreSQL.';

export const metadata: Metadata = {
  metadataBase: new URL('https://aguynamedkent7.github.io'),
  title,
  description,
  openGraph: {
    title, description, url: '/', type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={mona.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
