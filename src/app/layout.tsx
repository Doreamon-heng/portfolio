import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Developer Portfolio | Modern Web & Mobile Solutions',
  description:
    'Full Stack software developer specializing in Next.js, Laravel, Flutter, and RESTful web API architectures.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang='en' className='dark scroll-smooth'>
      <body
        className={`${inter.className} text-slate-100 antialiased min-h-screen flex flex-col relative`}>
        {children}
      </body>
    </html>
  );
}
