import { useContext } from 'react';
import { useProduce as useProduceContext } from '@/contexts/produce-context';

export const useProduce = () => {
    return useProduceContext();
};
