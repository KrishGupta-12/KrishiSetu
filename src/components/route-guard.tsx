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

  // Allow access to verification page regardless of status
  if (user.role === 'farmer' && pathname === '/farmer/verification') {
      return <>{children}</>;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex h-screen flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold text-destructive">Access Denied</h1>
        <p className="text-muted-foreground">You do not have permission to view this page.</p>
        <button onClick={() => router.replace('/login')} className="mt-4 text-primary underline">
          Return to Login
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
