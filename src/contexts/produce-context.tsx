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
  status: 'Available' | 'Reserved' | 'Sold';
  isOrganic?: boolean;
}

interface ProduceContextType {
  produceListings: Produce[];
  addProduce: (produce: Omit<Produce, 'id'>) => void;
  updateProduce: (id: string, updates: Partial<Omit<Produce, 'id'>>) => void;
  deleteProduce: (id: string) => void;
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
        status: 'Available',
        isOrganic: true,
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
        status: 'Available',
        isOrganic: false,
    },
     {
        id: 'prod-3',
        farmerId: 'farmer-1',
        farmerName: 'Ramesh Kumar',
        cropName: 'Wheat',
        quantity: '1 quintal',
        price: 'Rs. 20/kg',
        photoUrl: PlaceHolderImages.find(p => p.id === 'produce-3')?.imageUrl || '',
        photoHint: PlaceHolderImages.find(p => p.id === 'produce-3')?.imageHint || 'wheat',
        status: 'Sold',
        isOrganic: false,
    },
];

export const ProduceProvider = ({ children }: { children: ReactNode }) => {
  const [produceListings, setProduceListings] = useState<Produce[]>(initialProduce);

  const addProduce = (produce: Omit<Produce, 'id'>) => {
    const newProduce = { ...produce, id: `prod-${Date.now()}` };
    setProduceListings(prev => [newProduce, ...prev]);
  };
  
  const updateProduce = (id: string, updates: Partial<Omit<Produce, 'id'>>) => {
      setProduceListings(prev => prev.map(p => p.id === id ? {...p, ...updates} : p));
  }
  
  const deleteProduce = (id: string) => {
      setProduceListings(prev => prev.filter(p => p.id !== id));
  }

  return (
    <ProduceContext.Provider value={{ produceListings, addProduce, updateProduce, deleteProduce }}>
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
