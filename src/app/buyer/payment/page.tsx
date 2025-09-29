
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useOrders } from '@/hooks/use-inquiries';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Loader2, CheckCircle, ShieldCheck } from 'lucide-react';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { db } from '@/lib/firebase';
import { doc, updateDoc, runTransaction, getDoc } from 'firebase/firestore';
import { updateTrustScore } from '@/lib/trust-score-updater';


export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { orders } = useOrders();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const order = useMemo(() => {
    return orders.find(o => o.id === orderId);
  }, [orders, orderId]);

  useEffect(() => {
    if (!orderId || !order) {
      toast({ variant: 'destructive', title: 'Invalid Order', description: 'The order ID is missing or invalid.' });
      router.push('/buyer/my-orders');
    } else if (order?.status !== 'confirmed') {
      toast({ variant: 'destructive', title: 'Invalid Action', description: 'This order is not awaiting payment.' });
      router.push('/buyer/my-orders');
    }
  }, [orderId, order, router, toast]);

  const handlePayment = async () => {
    setIsLoading(true);
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    if (orderId && order) {
      const orderRef = doc(db, 'orders', orderId);
      const transactionId = `TXN${Date.now()}`;
      
      try {
        await runTransaction(db, async (transaction) => {
          // 1. Update each produce item's quantity
          for (const item of order.crops) {
            const produceRef = doc(db, 'produce', item.produceId);
            const produceDoc = await transaction.get(produceRef);

            if (!produceDoc.exists()) {
              throw new Error(`Produce item ${item.produceId} not found.`);
            }

            const currentQuantity = produceDoc.data().quantity;
            const newQuantity = currentQuantity - item.quantity;

            if (newQuantity < 0) {
              throw new Error(`Not enough stock for ${item.cropName}.`);
            }
            
            if (newQuantity > 0) {
              transaction.update(produceRef, { quantity: newQuantity });
            } else {
              transaction.update(produceRef, { quantity: 0, status: 'sold' });
            }
          }

          // 2. Update the order status
          transaction.update(orderRef, { status: 'delivered', transactionId });
        });

        // 3. Trigger trust score update for the farmer (after transaction succeeds)
        await updateTrustScore(order.farmerId);

        setIsLoading(false);
        setPaymentSuccess(true);
        toast({
          title: 'Payment Successful!',
          description: 'Your order has been confirmed and marked for delivery.',
        });
        setTimeout(() => {
            router.push('/buyer/my-orders');
        }, 3000);

      } catch (error: any) {
        console.error("Payment and update failed: ", error);
        toast({ variant: 'destructive', title: 'Update Failed', description: error.message || 'Payment was successful but updating order status failed.' });
        setIsLoading(false);
      }
    }
  };

  if (!order) {
    return (
        <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    )
  }

  if (paymentSuccess) {
      return (
        <div className="flex flex-col items-center justify-center text-center h-full">
            <CheckCircle className="h-24 w-24 text-green-500 mb-4" />
            <h1 className="text-3xl font-bold">Payment Successful!</h1>
            <p className="text-muted-foreground mt-2">You will be redirected to your orders page shortly.</p>
        </div>
      )
  }

  return (
    <div className="flex items-center justify-center">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Complete Your Payment</CardTitle>
          <CardDescription>Review your order and finalize the payment.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Order ID</span>
            <span className="font-mono">{orderId}</span>
          </div>
          <Separator />
          <div className="space-y-2">
             <h3 className="font-semibold">Items</h3>
             {order.crops.map(item => (
                 <div key={item.produceId} className="flex justify-between items-center text-sm">
                    <span>{item.cropName} ({item.quantity}kg x Rs. {item.unitPrice.toFixed(2)})</span>
                    <span>Rs. {item.total.toFixed(2)}</span>
                </div>
            ))}
          </div>
           <Separator />
           <h3 className="font-semibold">Payment Breakdown</h3>
            <Table>
                <TableBody>
                    <TableRow>
                        <TableCell className="text-muted-foreground">Subtotal (Crops)</TableCell>
                        <TableCell className="text-right">Rs. {order.subtotal.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-muted-foreground">Delivery Charges</TableCell>
                        <TableCell className="text-right">Rs. {order.deliveryCharges.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-muted-foreground">Platform Service Fee (2%)</TableCell>
                        <TableCell className="text-right">Rs. {order.platformFee.toFixed(2)}</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell className="text-muted-foreground">GST/Taxes</TableCell>
                        <TableCell className="text-right">Rs. {order.taxAmount.toFixed(2)}</TableCell>
                    </TableRow>
                    <TableRow className="font-bold text-base">
                        <TableCell>Total Payable</TableCell>
                        <TableCell className="text-right">Rs. {order.totalPayable.toFixed(2)}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button onClick={handlePayment} disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Pay Now - Rs. {order.totalPayable.toFixed(2)}
          </Button>
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-green-600" />
            <span>Secure Payments by KrishiSetu Gateway</span>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
