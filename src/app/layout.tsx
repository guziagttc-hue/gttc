import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { SideNav } from '@/components/layout/sidenav';
import { Header } from '@/components/layout/header';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase';

export const metadata: Metadata = {
  title: 'গুজিয়া টেকনিক্যাল ট্রেনিং সেন্টার',
  description: 'ট্রেনিং সেন্টার ম্যানেজমেন্ট সিস্টেম',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={cn('min-h-screen bg-background font-body antialiased')}>
        <FirebaseClientProvider>
          <div className="flex min-h-screen w-full">
            <SideNav />
            <div className="flex flex-1 flex-col">
              <Header />
              <main className="flex-1 bg-background p-4 md:p-8 pt-6">
                {children}
              </main>
              <footer className="text-center p-4 text-muted-foreground text-xs">
                &copy; {new Date().getFullYear()} Training Center Management System
              </footer>
            </div>
          </div>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
