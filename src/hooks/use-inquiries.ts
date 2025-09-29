'use client';

import { useContext } from 'react';
import { InquiryContext, useInquiries as useInquiriesContext } from '@/contexts/inquiries-context';

export const useInquiries = () => {
    const context = useContext(InquiryContext);
    if (!context) {
        throw new Error('useInquiries must be used within an InquiryProvider');
    }
    return context;
}

export type { Inquiry, InquiryItem } from '@/contexts/inquiries-context';

    