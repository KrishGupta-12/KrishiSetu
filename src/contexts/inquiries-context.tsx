'use client';

import React, { createContext, useState, useContext, ReactNode } from 'react';
import { useProduce } from '@/hooks/use-produce';

// Define the shape of a single item in an inquiry
export interface InquiryItem {
  produceId: string;
  cropName: string;
  quantity: string;
  price: string;
  farmerName: string;
  requestedQuantity: number;
}

// Define the shape of an entire inquiry
export interface Inquiry {
  id: string;
  buyerId: string;
  buyerName: string;
  phone: string;
  deliveryMethod: 'pickup' | 'delivery';
  deliveryAddress?: string;
  items: InquiryItem[];
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Paid';
  rejectionReason?: string;
}

// Define the context type
interface InquiryContextType {
  inquiries: Inquiry[];
  addInquiry: (inquiry: Omit<Inquiry, 'id' | 'status'>) => void;
  updateInquiryStatus: (inquiryId: string, status: 'Accepted' | 'Rejected' | 'Paid', reason?: string) => void;
}

export const InquiryContext = createContext<InquiryContextType | undefined>(undefined);

// Initial mock data
const initialInquiries: Inquiry[] = [];

export const InquiryProvider = ({ children }: { children: ReactNode }) => {
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const { updateProduce } = useProduce();

  const addInquiry = (inquiry: Omit<Inquiry, 'id' | 'status'>) => {
    const newInquiry = { ...inquiry, id: `inq-${Date.now()}`, status: 'Pending' as const };
    setInquiries(prev => [newInquiry, ...prev]);
  };

  const updateInquiryStatus = (inquiryId: string, status: 'Accepted' | 'Rejected' | 'Paid', reason?: string) => {
    setInquiries(prev =>
      prev.map(inq =>
        inq.id === inquiryId
          ? {
              ...inq,
              status,
              rejectionReason: status === 'Rejected' ? reason : undefined,
            }
          : inq
      )
    );

    if (status === 'Paid') {
      const inquiry = inquiries.find(inq => inq.id === inquiryId);
      if (inquiry) {
        inquiry.items.forEach(item => {
          updateProduce(item.produceId, { status: 'Sold' });
        });
      }
    }
  };

  return (
    <InquiryContext.Provider value={{ inquiries, addInquiry, updateInquiryStatus }}>
      {children}
    </InquiryContext.Provider>
  );
};

export const useInquiries = () => {
  const context = useContext(InquiryContext);
  if (context === undefined) {
    throw new Error('useInquiries must be used within an InquiryProvider');
  }
  return context;
};
