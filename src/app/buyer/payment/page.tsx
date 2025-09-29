'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useInquiries } from '@/hooks/use-inquiries';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Loader2, CheckCircle, ShieldCheck } from 'lucide-react';

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { inquiries, updateInquiryStatus } = useInquiries();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const inquiry = useMemo(() => {
    return inquiries.find(inq => inq.id === orderId);
  }, [inquiries, orderId]);

  const totalAmount = useMemo(() => {
    if (!inquiry) return 0;
    const itemsTotal = inquiry.items.reduce((acc, item) => {
        const price = parseFloat(item.price.replace(/Rs.\s?/, '').split('/')[0]);
        return acc + (price * item.requestedQuantity);
    }, 0);
    const deliveryCharge = inquiry.deliveryMethod === 'delivery' ? 150 : 0;
    return itemsTotal + deliveryCharge;
  }, [inquiry]);

  useEffect(() => {
    if (!orderId || !inquiry) {
      toast({ variant: 'destructive', title: 'Invalid Order', description: 'The order ID is missing or invalid.' });
      router.push('/buyer/my-orders');
    }
    if (inquiry?.status !== 'Accepted') {
      toast({ variant: 'destructive', title: 'Invalid Action', description: 'This order is not awaiting payment.' });
      router.push('/buyer/my-orders');
    }
  }, [orderId, inquiry, router, toast]);

  const handlePayment = async () => {
    setIsLoading(true);
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    if (orderId) {
      updateInquiryStatus(orderId, 'Paid');
      setIsLoading(false);
      setPaymentSuccess(true);
      toast({
        title: 'Payment Successful!',
        description: 'Your order has been confirmed.',
      });
      setTimeout(() => {
          router.push('/buyer/my-orders');
      }, 3000);
    }
  };

  if (!inquiry) {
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
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Complete Your Payment</CardTitle>
          <CardDescription>Review your order and finalize the payment.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Order ID</span>
            <span className="font-mono text-sm">{orderId}</span>
          </div>
          <Separator />
          <div className="space-y-2">
            {inquiry.items.map(item => (
                 <div key={item.produceId} className="flex justify-between items-center text-sm">
                    <span>{item.cropName} (x{item.requestedQuantity})</span>
                    <span>Rs. {(parseFloat(item.price.replace(/Rs.\s?/, '').split('/')[0]) * item.requestedQuantity).toFixed(2)}</span>
                </div>
            ))}
             {inquiry.deliveryMethod === 'delivery' && (
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Delivery Fee</span>
                    <span>Rs. 150.00</span>
                </div>
            )}
          </div>
           <Separator />
           <div className="flex justify-between items-center font-bold text-lg">
                <span>Total Amount</span>
                <span>Rs. {totalAmount.toFixed(2)}</span>
           </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button onClick={handlePayment} disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Pay Now - Rs. {totalAmount.toFixed(2)}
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
