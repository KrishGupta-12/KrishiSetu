'use client';

import { AuthProvider } from '@/contexts/auth-context';
import { ProduceProvider } from '@/contexts/produce-context';
import { InquiryProvider } from '@/contexts/inquiries-context';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ProduceProvider>
        <InquiryProvider>
          {children}
        </InquiryProvider>
      </ProduceProvider>
    </AuthProvider>
  );
}

    