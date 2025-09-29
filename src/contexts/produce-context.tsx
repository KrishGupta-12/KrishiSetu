
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, onSnapshot, doc, query, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';

export interface Produce {
  id: string;
  farmerId: string;
  farmerName: string;
  cropName: string;
  quantity: string;
  price: string;
  photoUrl: string;
  photoHint: string;
  status: 'Available' | 'Reserved' | 'Sold';
  isOrganic?: boolean;
  createdAt: any;
}

interface ProduceContextType {
  produceListings: Produce[];
  addProduce: (produce: Omit<Produce, 'id' | 'createdAt'>) => Promise<void>;
  updateProduce: (id: string, updates: Partial<Omit<Produce, 'id' | 'createdAt'>>) => Promise<void>;
  deleteProduce: (id: string) => Promise<void>;
}

export const ProduceContext = createContext<ProduceContextType | undefined>(undefined);

export const ProduceProvider = ({ children }: { children: ReactNode }) => {
  const [produceListings, setProduceListings] = useState<Produce[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    const q = query(collection(db, 'produce'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const listingsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Produce));
      setProduceListings(listingsData);
    });
    return () => unsubscribe();
  }, []);

  const addProduce = async (produce: Omit<Produce, 'id' | 'createdAt'>) => {
    await addDoc(collection(db, 'produce'), {
      ...produce,
      createdAt: serverTimestamp(),
    });
  };
  
  const updateProduce = async (id: string, updates: Partial<Omit<Produce, 'id' | 'createdAt'>>) => {
    const produceDocRef = doc(db, 'produce', id);
    await updateDoc(produceDocRef, updates);
  }
  
  const deleteProduce = async (id: string) => {
    await deleteDoc(doc(db, 'produce', id));
  }

  return (
    <ProduceContext.Provider value={{ produceListings, addProduce, updateProduce, deleteProduce }}>
      {children}
    </ProduceContext.Provider>
  );
};

// Export a static version of the update function for use in other contexts
export const updateProduce = async (id: string, updates: Partial<Omit<Produce, 'id' | 'createdAt'>>) => {
    const produceDocRef = doc(db, 'produce', id);
    await updateDoc(produceDocRef, updates);
}
