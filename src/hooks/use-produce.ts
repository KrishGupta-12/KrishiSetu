
import { useContext } from 'react';
import { ProduceContext } from '@/contexts/produce-context';
export { updateProduce } from '@/contexts/produce-context';

export const useProduce = () => {
    const context = useContext(ProduceContext);
    if (!context) {
        throw new Error('useProduce must be used within a ProduceProvider');
    }
    return context;
};

export type { Produce } from '@/contexts/produce-context';
