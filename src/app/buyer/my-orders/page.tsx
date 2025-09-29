
'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Link from 'next/link';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Download, CreditCard, X, Star, MessageSquareWarning } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Invoice, FarmerDetails } from '@/components/invoice';
import { useOrders, Order } from '@/hooks/use-inquiries';
import { useAuth, User } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { db } from '@/lib/firebase';
import { addDoc, collection, doc, getDoc, serverTimestamp, Timestamp } from 'firebase/firestore';

const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
});

const disputeSchema = z.object({
  reason: z.string().min(20, 'Please provide a detailed reason for the dispute (min. 20 characters).'),
});

interface TrustScore {
    trustScore: number;
}

export default function MyOrdersPage() {
  const { orders } = useOrders();
  const { user } = useAuth() as { user: User };
  const { toast } = useToast();
  const [selectedOrderForReview, setSelectedOrderForReview] = useState<Order | null>(null);
  const [selectedOrderForDispute, setSelectedOrderForDispute] = useState<Order | null>(null);
  const [selectedOrderForInvoice, setSelectedOrderForInvoice] = useState<Order | null>(null);
  const [invoiceFarmerDetails, setInvoiceFarmerDetails] = useState<FarmerDetails | undefined>(undefined);


  const reviewForm = useForm<z.infer<typeof reviewSchema>>({ resolver: zodResolver(reviewSchema), defaultValues: { rating: 0 } });
  const disputeForm = useForm<z.infer<typeof disputeSchema>>({ resolver: zodResolver(disputeSchema) });

  const handleDownloadInvoice = async (order: Order) => {
    const invoiceElement = document.getElementById(`invoice-container-${order.id}`);
    if (!invoiceElement) {
        toast({variant: 'destructive', title: "Error", description: "Could not find invoice to download."});
        return;
    }

    const canvas = await html2canvas(invoiceElement, {
      scale: 2,
      useCORS: true,
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`invoice-${order.id.substring(0, 8)}.pdf`);
    
    setSelectedOrderForInvoice(null);
  };
  
  const triggerDownload = async (order: Order) => {
    setSelectedOrderForInvoice(order);

    // Fetch farmer details for the invoice
    try {
        // NOTE: The query for `users` collection in Firestore requires the Auth UID, not the digitalId.
        // We do not have the farmer's UID on the order object.
        // For this demo, we'll mock the details. A real app would need to include the farmer's UID on the order object.
        const trustScoreQuery = await getDoc(doc(db, 'trustScores', order.farmerId));

        let details: FarmerDetails = { name: 'Ram Singh', village: 'Rampur, Punjab', contact: '+91-9988776655', trustScore: 0 };
        
        if (trustScoreQuery.exists()) {
            details.trustScore = (trustScoreQuery.data() as TrustScore).trustScore;
        }
        setInvoiceFarmerDetails(details);
        
    } catch(e) {
        console.error("Failed to fetch farmer details for invoice", e);
        // Fallback to mock data even if query fails
        setInvoiceFarmerDetails({ name: 'Ram Singh', village: 'Rampur, Punjab', contact: '+91-9988776655', trustScore: 82 });
    }
    
    setTimeout(() => handleDownloadInvoice(order), 500);
  }

  const handleReviewSubmit = async (values: z.infer<typeof reviewSchema>) => {
    if (!user || !selectedOrderForReview) return;

    await addDoc(collection(db, 'reviews'), {
      buyerId: user.id,
      buyerName: user.name,
      farmerId: selectedOrderForReview.farmerId,
      orderId: selectedOrderForReview.id,
      rating: values.rating,
      comment: values.comment,
      createdAt: serverTimestamp(),
    });

    toast({ title: 'Review Submitted!', description: 'Thank you for your feedback.' });
    setSelectedOrderForReview(null);
    reviewForm.reset();
  };

  const handleDisputeSubmit = async (values: z.infer<typeof disputeSchema>) => {
    if (!user || !selectedOrderForDispute) return;

    await addDoc(collection(db, 'disputes'), {
      orderId: selectedOrderForDispute.id,
      buyerId: user.id,
      farmerId: selectedOrderForDispute.farmerId,
      status: 'open',
      reason: values.reason,
      conversation: [
        {
          senderId: user.id,
          senderName: user.name,
          message: values.reason,
          timestamp: Timestamp.now(),
        },
      ],
      createdAt: serverTimestamp(),
    });

    toast({ title: 'Dispute Raised', description: 'The dispute has been filed. The farmer and admin have been notified.' });
    setSelectedOrderForDispute(null);
    disputeForm.reset();
  };

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'pending': return <Badge variant="secondary">Pending Farmer Confirmation</Badge>;
      case 'confirmed': return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">Awaiting Payment</Badge>;
      case 'delivered': return <Badge className="bg-green-100 text-green-800 border-green-200">Delivered</Badge>;
      case 'cancelled': return <Badge variant="destructive">Cancelled</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
          <p className="text-muted-foreground">
            View your order history, make payments, and download invoices.
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Order History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Farmer</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.length > 0 ? orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">{order.id.substring(0, 8)}</TableCell>
                    <TableCell>{order.createdAt instanceof Timestamp ? order.createdAt.toDate().toLocaleDateString() : 'Processing...'}</TableCell>
                    <TableCell>{order.farmerId}</TableCell>
                    <TableCell>₹{order.totalPayable.toFixed(2)}</TableCell>
                    <TableCell>
                      {getStatusBadge(order.status)}
                    </TableCell>
                    <TableCell className="text-right flex items-center justify-end gap-2">
                      {order.status === 'confirmed' && (
                        <Button asChild size="sm">
                          <Link href={`/buyer/payment?orderId=${order.id}`}>
                            <CreditCard className="mr-2 h-4 w-4" />
                            Pay
                          </Link>
                        </Button>
                      )}
                      {order.status === 'delivered' && (
                        <>
                          <Button variant="outline" size="sm" onClick={() => triggerDownload(order)}>
                            <Download className="mr-2 h-4 w-4" />
                            Invoice
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setSelectedOrderForReview(order)}>
                            <Star className="mr-2 h-4 w-4" />
                            Rate Farmer
                          </Button>
                        </>
                      )}
                      {order.status !== 'pending' && order.status !== 'cancelled' && (
                        <Button variant="destructive" size="sm" onClick={() => setSelectedOrderForDispute(order)}>
                          <MessageSquareWarning className="mr-2 h-4 w-4" />
                          Dispute
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      You have not placed any orders yet.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

       {/* Hidden Container for PDF Generation */}
      {selectedOrderForInvoice && (
        <div className="opacity-0 fixed -z-50 left-[-9999px] top-0">
            <div id={`invoice-container-${selectedOrderForInvoice.id}`} className="w-[800px]">
                <Invoice order={selectedOrderForInvoice} user={user} farmerDetails={invoiceFarmerDetails} />
            </div>
        </div>
      )}


      <Dialog open={!!selectedOrderForReview} onOpenChange={() => setSelectedOrderForReview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rate Farmer</DialogTitle>
            <DialogDescription>Your feedback helps other buyers.</DialogDescription>
          </DialogHeader>
          <form onSubmit={reviewForm.handleSubmit(handleReviewSubmit)}>
            <div className="py-4 space-y-4">
              <div className="flex items-center justify-center gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star
                    key={star}
                    className={`h-8 w-8 cursor-pointer transition-colors ${reviewForm.watch('rating') >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                    onClick={() => reviewForm.setValue('rating', star)}
                  />
                ))}
              </div>
              <Textarea
                placeholder="Add a comment (optional)..."
                {...reviewForm.register('comment')}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={reviewForm.watch('rating') === 0}>Submit Review</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedOrderForDispute} onOpenChange={() => setSelectedOrderForDispute(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Raise a Dispute</DialogTitle>
            <DialogDescription>Order ID: {selectedOrderForDispute?.id.substring(0, 8)}</DialogDescription>
          </DialogHeader>
          <form onSubmit={disputeForm.handleSubmit(handleDisputeSubmit)}>
            <div className="py-4">
              <Textarea
                placeholder="Please describe the issue with your order in detail. e.g., quality issues, quantity mismatch, etc."
                className="min-h-[120px]"
                {...disputeForm.register('reason')}
              />
              {disputeForm.formState.errors.reason && <p className="text-sm font-medium text-destructive mt-2">{disputeForm.formState.errors.reason.message}</p>}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedOrderForDispute(null)}>Cancel</Button>
              <Button type="submit" variant="destructive">Submit Dispute</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
