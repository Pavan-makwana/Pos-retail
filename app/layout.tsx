import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { Toaster } from '@/components/ui/sonner';

import { PageTransition } from '@/components/PageTransition';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Retail POS',
  description: 'Point of Sale system built with Next.js',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} dark:bg-zinc-950 dark:text-zinc-50 bg-slate-50 text-slate-900`}>
        <div className="flex h-screen w-full overflow-hidden bg-background">
          <Sidebar />
          <div className="flex flex-col flex-1 h-full min-w-0">
            <Header />
            <main className="flex-1 overflow-auto bg-muted/10 p-4 lg:p-6 lg:pl-6 pl-14 pt-16 lg:pt-6">
              <PageTransition>
                {children}
              </PageTransition>
            </main>
          </div>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
