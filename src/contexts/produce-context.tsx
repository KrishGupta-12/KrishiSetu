
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { collection, addDoc, updateDoc, deleteDoc, onSnapshot, doc, query, serverTimestamp, Timestamp, getDoc, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { User } from './auth-context';

export interface Produce {
  id: string;
  farmerId: string; // farmer's digital id
  farmerAuthUid: string; // farmer's auth uid
  cropName: string;
  quantity: number; // Represents the number of units
  unitSize: number; // e.g., 5 (for 5kg)
  unitDescription: string; // e.g., "5 kg Bag"
  unitPrice: number; // Price per unit
  status: 'available' | 'sold' | 'reserved';
  photoURL: string;
  location: string;
  listedAt: Timestamp;
  expiryDate?: string;
  farmerName: string;
  farmerTrustScore?: number;
}

interface ProduceContextType {
  produceListings: Produce[];
  addProduce: (produce: Omit<Produce, 'id' | 'listedAt' | 'farmerId' | 'farmerName' | 'farmerTrustScore' | 'farmerAuthUid'>, user: User) => Promise<void>;
  updateProduce: (id: string, updates: Partial<Omit<Produce, 'id' | 'listedAt' | 'farmerId' | 'farmerName' | 'farmerTrustScore' | 'farmerAuthUid'>>, authUid: string) => Promise<void>;
  deleteProduce: (id: string) => Promise<void>;
}

export const ProduceContext = createContext<ProduceContextType | undefined>(undefined);

export const ProduceProvider = ({ children }: { children: ReactNode }) => {
  const [produceListings, setProduceListings] = useState<Produce[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'produce'));
    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const listingsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Produce));
      
      // Fetch all trust scores in one go
      const trustScoresCollection = await getDocs(collection(db, 'trustScores'));
      const trustScoresMap = new Map<string, number>();
      trustScoresCollection.forEach(doc => {
          trustScoresMap.set(doc.id, doc.data().trustScore);
      });
      
      // Map scores to listings
      const listingsWithScores = listingsData.map(listing => ({
          ...listing,
          farmerTrustScore: trustScoresMap.get(listing.farmerId) || undefined
      }));

      setProduceListings(listingsWithScores);
    });
    return () => unsubscribe();
  }, []);

  const addProduce = async (produce: Omit<Produce, 'id' | 'listedAt' | 'farmerId' | 'farmerName' | 'farmerTrustScore' | 'farmerAuthUid'>, user: User) => {
    if (!user) throw new Error("User must be logged in to add produce.");

    const trustScoreRef = doc(db, 'trustScores', user.digitalId);
    let trustScore = 0;
    try {
        const trustScoreSnap = await getDoc(trustScoreRef);
        if (trustScoreSnap.exists()) {
            trustScore = trustScoreSnap.data().trustScore || 0;
        }
    } catch (e) {
        console.error("Could not fetch trust score for new produce listing:", e);
    }

    await addDoc(collection(db, 'produce'), {
      ...produce,
      farmerId: user.digitalId,
      farmerAuthUid: user.id,
      farmerName: user.name,
      farmerTrustScore: trustScore,
      listedAt: serverTimestamp(),
    });
  };
  
  const updateProduce = async (id: string, updates: Partial<Omit<Produce, 'id' | 'listedAt' | 'farmerId' | 'farmerName' | 'farmerTrustScore' | 'farmerAuthUid'>>, authUid: string) => {
    const produceDocRef = doc(db, 'produce', id);
    const updateData = { ...updates, farmerAuthUid: authUid };
    await updateDoc(produceDocRef, updateData);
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

