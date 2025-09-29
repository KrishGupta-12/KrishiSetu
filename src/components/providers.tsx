'use client';

import { AuthProvider } from '@/contexts/auth-context';
import { ProduceProvider } from '@/contexts/produce-context';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ProduceProvider>
        {children}
      </ProduceProvider>
    </AuthProvider>
  );
}
