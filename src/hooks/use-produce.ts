import { useProduce as useProduceContext } from '@/contexts/produce-context';
export { ProduceContext } from '@/contexts/produce-context';

export const useProduce = () => {
    return useProduceContext();
};

export type { Produce } from '@/contexts/produce-context';
