'use client';

import React, { createContext, useState, useContext, ReactNode } from 'react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export interface Produce {
  id: string;
  farmerId: string;
  farmerName: string;
  cropName: string;
  quantity: string;
  price: string;
  photoUrl: string;
  photoHint: string;
}

interface ProduceContextType {
  produceListings: Produce[];
  addProduce: (produce: Omit<Produce, 'id'>) => void;
}

export const ProduceContext = createContext<ProduceContextType | undefined>(undefined);

const initialProduce: Produce[] = [
    {
        id: 'prod-1',
        farmerId: 'farmer-1',
        farmerName: 'Ramesh Kumar',
        cropName: 'Tomatoes',
        quantity: '50 kg',
        price: 'Rs. 25/kg',
        photoUrl: PlaceHolderImages.find(p => p.id === 'produce-1')?.imageUrl || '',
        photoHint: PlaceHolderImages.find(p => p.id === 'produce-1')?.imageHint || 'tomatoes',
    },
    {
        id: 'prod-2',
        farmerId: 'farmer-2',
        farmerName: 'Sita Devi',
        cropName: 'Corn',
        quantity: '100 cobs',
        price: 'Rs. 10/cob',
        photoUrl: PlaceHolderImages.find(p => p.id === 'produce-2')?.imageUrl || '',
        photoHint: PlaceHolderImages.find(p => p.id === 'produce-2')?.imageHint || 'corn',
    },
];

export const ProduceProvider = ({ children }: { children: ReactNode }) => {
  const [produceListings, setProduceListings] = useState<Produce[]>(initialProduce);

  const addProduce = (produce: Omit<Produce, 'id'>) => {
    const newProduce = { ...produce, id: `prod-${Date.now()}` };
    setProduceListings(prev => [newProduce, ...prev]);
  };

  return (
    <ProduceContext.Provider value={{ produceListings, addProduce }}>
      {children}
    </ProduceContext.Provider>
  );
};

export const useProduce = () => {
  const context = useContext(ProduceContext);
  if (context === undefined) {
    throw new Error('useProduce must be used within a ProduceProvider');
  }
  return context;
};
