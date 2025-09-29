
'use client';

import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { collection, addDoc, updateDoc, onSnapshot, doc, query, where, orderBy, serverTimestamp, Timestamp, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth, User } from '@/hooks/use-auth';
import { updateDoc as updateProduceDoc } from 'firebase/firestore';

export interface OrderCrop {
    cropName: string;
    quantity: number; // Number of units
    unitPrice: number; // Price per unit
    total: number;
    produceId: string;
    unitSize: number;
}

export interface Order {
  id: string;
  buyerId: string; // buyer's auth uid
  buyerName: string;
  farmerId: string; // farmer's digital id
  farmerAuthUid: string; // farmer's auth uid
  farmerName: string; // farmer's name
  crops: OrderCrop[];
  subtotal: number;
  deliveryCharges: number;
  platformFee: number;
  taxAmount: number;
  totalPayable: number;
  paymentMode: 'UPI' | 'Card' | 'NetBanking' | 'COD';
  transactionId?: string;
  status: 'pending' | 'confirmed' | 'delivered' | 'cancelled';
  collectionMode: 'SELF PICKUP' | 'HOME DELIVERY';
  deliveryAddress?: string;
  createdAt: Timestamp;
}

interface OrderContextType {
  orders: Order[];
  createOrder: (orderData: Omit<Order, 'id' | 'createdAt' | 'farmerAuthUid'>) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
}

export const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider = ({ children }: { children: ReactNode }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }

    let q;
    if (user.role === 'admin') {
      q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    } else if (user.role === 'buyer') {
      q = query(collection(db, 'orders'), where('buyerId', '==', user.id), orderBy('createdAt', 'desc'));
    } else { // farmer
      q = query(collection(db, 'orders'), where('farmerAuthUid', '==', user.id), orderBy('createdAt', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      setOrders(ordersData);
    }, (error) => {
      console.error("Firestore (orders) snapshot error:", error);
    });

    return () => unsubscribe();
  }, [user]);

  const createOrder = async (orderData: Omit<Order, 'id' | 'createdAt' | 'farmerAuthUid'>) => {
     const farmerUserQuery = query(collection(db, 'users'), where('digitalId', '==', orderData.farmerId));
     const farmerUserSnap = await getDocs(farmerUserQuery);

     let farmerAuthUid: string = '';
     if (!farmerUserSnap.empty) {
         farmerAuthUid = farmerUserSnap.docs[0].id;
     } else {
        throw new Error(`Could not find farmer with digital ID ${orderData.farmerId}`);
     }

    await addDoc(collection(db, 'orders'), {
        ...orderData,
        farmerAuthUid,
        createdAt: serverTimestamp(),
    });
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, { status });

    if (status === 'confirmed') {
      const order = orders.find(o => o.id === orderId);
      if (order) {
        for (const crop of order.crops) {
          const produceRef = doc(db, 'produce', crop.produceId);
          await updateProduceDoc(produceRef, { status: 'reserved' });
        }
      }
    }
  };

  return (
    <OrderContext.Provider value={{ orders, createOrder, updateOrderStatus }}>
      {children}
    </OrderContext.Provider>
  );
};
