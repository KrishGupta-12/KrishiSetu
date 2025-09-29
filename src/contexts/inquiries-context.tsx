
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { collection, addDoc, updateDoc, onSnapshot, doc, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
import { updateProduce } from '@/hooks/use-produce';

// Define the shape of a single item in an inquiry
export interface InquiryItem {
  produceId: string;
  cropName: string;
  quantity: string;
  price: string;
  farmerName: string;
  farmerId: string;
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
  createdAt: any; // Firestore timestamp
}

// Define the context type
interface InquiryContextType {
  inquiries: Inquiry[];
  addInquiry: (inquiry: Omit<Inquiry, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  updateInquiryStatus: (inquiryId: string, status: 'Accepted' | 'Rejected' | 'Paid', reason?: string) => Promise<void>;
}

export const InquiryContext = createContext<InquiryContextType | undefined>(undefined);

export const InquiryProvider = ({ children }: { children: ReactNode }) => {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setInquiries([]);
      return;
    };

    let q;
    if (user.role === 'admin') {
        q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
    } else if (user.role === 'buyer') {
        q = query(collection(db, 'inquiries'), where('buyerId', '==', user.id), orderBy('createdAt', 'desc'));
    } else { // farmer
        q = query(collection(db, 'inquiries'), where('items', 'array-contains-any', [{farmerId: user.id}]), orderBy('createdAt', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const inquiriesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Inquiry));
      
      // The array-contains-any query for farmers is tricky in firestore, so we double-filter on the client.
      if (user.role === 'farmer') {
        setInquiries(inquiriesData.filter(inq => inq.items.some(item => item.farmerId === user.id)));
      } else {
        setInquiries(inquiriesData);
      }
    });

    return () => unsubscribe();
  }, [user]);

  const addInquiry = async (inquiry: Omit<Inquiry, 'id' | 'status' | 'createdAt'>) => {
    await addDoc(collection(db, 'inquiries'), {
        ...inquiry,
        status: 'Pending',
        createdAt: new Date(),
    });
  };

  const updateInquiryStatus = async (inquiryId: string, status: 'Accepted' | 'Rejected' | 'Paid', reason?: string) => {
    const inquiryRef = doc(db, 'inquiries', inquiryId);
    await updateDoc(inquiryRef, {
        status,
        rejectionReason: status === 'Rejected' ? reason : null,
    });

    if (status === 'Paid') {
      const inquiry = inquiries.find(inq => inq.id === inquiryId);
      if (inquiry) {
        for (const item of inquiry.items) {
          await updateProduce(item.produceId, { status: 'Sold' });
        }
      }
    }
  };

  return (
    <InquiryContext.Provider value={{ inquiries, addInquiry, updateInquiryStatus }}>
      {children}
    </InquiryContext.Provider>
  );
};
