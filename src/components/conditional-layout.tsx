'use client';

import { usePathname } from 'next/navigation';
import { SideNav } from '@/components/layout/sidenav';
import { Header } from '@/components/layout/header';

const publicPaths = ['/login', '/signup'];

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicPage = publicPaths.includes(pathname);

  if (isPublicPage) {
    return <>{children}</>;
  }

  return (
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
  );
}
