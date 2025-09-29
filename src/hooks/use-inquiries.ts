
'use client';
import { useContext } from 'react';
import { OrderContext } from '@/contexts/inquiries-context';

export const useOrders = () => {
    const context = useContext(OrderContext);
    if (!context) {
        throw new Error('useOrders must be used within an OrderProvider');
    }
    return context;
}

export type { Order, OrderCrop } from '@/contexts/inquiries-context';
