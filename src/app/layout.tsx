// src/app/layout.tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../app/globals.css';
import { ToastProvider } from '@/components/providers/ToastProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'CodeTest Platform - Online Coding Assessment',
  description: 'Practice coding problems and take programming tests online. Test your skills in JavaScript, Python, Java, and C++.',
  keywords: 'coding, programming, tests, assessment, javascript, python, java, c++, online coding',
  authors: [{ name: 'CodeTest Platform' }],
  openGraph: {
    title: 'CodeTest Platform',
    description: 'Online Coding Assessment Platform',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      
      <body className={inter.className} suppressHydrationWarning>
        {children}
        <ToastProvider />
      </body>
      
    </html>
  );
}