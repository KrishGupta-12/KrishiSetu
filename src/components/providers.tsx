'use client';

import { AuthProvider } from '@/contexts/auth-context';
import { ProduceProvider } from '@/contexts/produce-context';
import { InquiryProvider } from '@/contexts/inquiries-context';
import { TooltipProvider } from '@/components/ui/tooltip';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ProduceProvider>
        <InquiryProvider>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </InquiryProvider>
      </ProduceProvider>
    </AuthProvider>
  );
}
