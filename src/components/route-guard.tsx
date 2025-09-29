'use client';

import { useAuth, UserRole, User } from '@/hooks/use-auth';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';

interface RouteGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export function RouteGuard({ allowedRoles, children }: RouteGuardProps) {
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const user = auth.user as User | null;

  useEffect(() => {
    if (!auth.loading && !user) {
      router.replace('/login');
    }
  }, [auth.loading, user, router]);

  if (auth.loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (user.role === 'farmer' && user.status !== 'Verified' && pathname.startsWith('/farmer')) {
      const allowedPaths = ['/farmer/verification', '/farmer/profile', '/farmer/dashboard'];
      if (!allowedPaths.includes(pathname)) {
          router.replace('/farmer/dashboard');
          return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          );
      }
  }

  if (!allowedRoles.includes(user.role)) {
     setTimeout(() => {
        auth.logout();
      }, 3000);
    return (
      <div className="flex h-screen flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold text-destructive">Access Denied</h1>
        <p className="text-muted-foreground">You do not have permission to view this page. Logging you out.</p>
      </div>
    );
  }

  return <>{children}</>;
}
