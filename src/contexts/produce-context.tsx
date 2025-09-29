
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, onSnapshot, doc, query, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { User } from './auth-context';

export interface Produce {
  id: string;
  farmerId: string; // farmer's digital id
  cropName: string;
  quantity: number;
  unitPrice: number;
  status: 'available' | 'sold' | 'reserved';
  photoURL: string;
  location: string;
  listedAt: Timestamp;
  expiryDate?: string;
  farmerName: string;
}

interface ProduceContextType {
  produceListings: Produce[];
  addProduce: (produce: Omit<Produce, 'id' | 'listedAt' | 'farmerId' | 'farmerName'>, user: User) => Promise<void>;
  updateProduce: (id: string, updates: Partial<Omit<Produce, 'id' | 'listedAt'>>) => Promise<void>;
  deleteProduce: (id: string) => Promise<void>;
}

export const ProduceContext = createContext<ProduceContextType | undefined>(undefined);

export const ProduceProvider = ({ children }: { children: ReactNode }) => {
  const [produceListings, setProduceListings] = useState<Produce[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'produce'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const listingsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Produce));
      setProduceListings(listingsData);
    });
    return () => unsubscribe();
  }, []);

  const addProduce = async (produce: Omit<Produce, 'id' | 'listedAt' | 'farmerId' | 'farmerName'>, user: User) => {
    if (!user) throw new Error("User must be logged in to add produce.");
    await addDoc(collection(db, 'produce'), {
      ...produce,
      farmerId: user.digitalId, // Use digitalId
      farmerName: user.name,
      listedAt: serverTimestamp(),
    });
  };
  
  const updateProduce = async (id: string, updates: Partial<Omit<Produce, 'id' | 'listedAt'>>) => {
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
