'use client';

import { useUser } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const publicPaths = ['/login', '/signup'];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    if (loading) {
      return; // Wait for user status to be determined
    }

    const isPublicPath = publicPaths.includes(pathname);

    if (!user && !isPublicPath) {
      router.push('/login');
    } else if (user && isPublicPath) {
      router.push('/');
    } else {
      setIsVerifying(false);
    }
  }, [user, loading, router, pathname]);

  if (isVerifying) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <p>লোড হচ্ছে...</p>
      </div>
    );
  }

  return <>{children}</>;
}
