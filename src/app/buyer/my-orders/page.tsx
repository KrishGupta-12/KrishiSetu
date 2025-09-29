
'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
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
import { Download, CreditCard, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { Invoice } from '@/components/invoice';
import type { Order } from '@/components/invoice';
import { useInquiries } from '@/hooks/use-inquiries';
import { useAuth } from '@/hooks/use-auth';

export default function MyOrdersPage() {
  const { inquiries } = useInquiries();
  const { user } = useAuth();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const orders: Order[] = useMemo(() => {
    if (!user) return [];
    
    return inquiries
        .filter(inq => inq.buyerId === user.id && (inq.status === 'Accepted' || inq.status === 'Paid'))
        .map(inquiry => {
            const subtotal = inquiry.items.reduce((acc, item) => acc + (parseFloat(item.price.replace(/Rs.\s?/, '').split('/')[0]) * item.requestedQuantity), 0);
            const platformFee = subtotal * 0.02;
            const taxes = (subtotal + platformFee) * 0.05;
            const deliveryCharges = inquiry.deliveryMethod === 'delivery' ? 150 : 0;
            const total = subtotal + deliveryCharges + platformFee + taxes;

            return {
                invoiceNumber: `INV-${inquiry.id.substring(0, 8)}`,
                orderId: inquiry.id,
                date: inquiry.createdAt?.toDate ? inquiry.createdAt.toDate().toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                buyer: {
                    name: inquiry.buyerName,
                    id: inquiry.buyerId,
                    digitalId: user.digitalId || 'N/A',
                    contact: inquiry.phone,
                    email: user.email || '',
                    address: inquiry.deliveryAddress || 'Self-pickup',
                },
                farmer: { // This part is still a simplification
                    name: inquiry.items[0]?.farmerName || 'N/A',
                    id: inquiry.items[0]?.farmerId || 'N/A',
                },
                items: inquiry.items.map(item => ({
                    id: item.produceId,
                    crop: item.cropName,
                    quantity: `${item.requestedQuantity} of ${item.quantity}`,
                    requestedQuantity: item.requestedQuantity,
                    unitPrice: parseFloat(item.price.replace(/Rs.\s?/, '').split('/')[0]),
                    total: parseFloat(item.price.replace(/Rs.\s?/, '').split('/')[0]) * item.requestedQuantity,
                })),
                total,
                payment: {
                    mode: inquiry.status === 'Paid' ? 'Online (UPI)' : 'Pending',
                    transactionId: inquiry.status === 'Paid' ? `TXN${inquiry.id.substring(0,8)}` : 'N/A',
                    status: inquiry.status === 'Paid' ? 'Successful' : 'Awaiting Payment',
                },
                deliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 3 days from now
                notes: inquiry.deliveryMethod === 'pickup' ? 'Self-pickup from the farm.' : 'Buyer can track order via KrishiSetu app.',
            };
        });
  }, [inquiries, user]);


  const handlePrint = () => {
    window.print();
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
                  <TableRow key={order.orderId}>
                    <TableCell className="font-medium">{order.orderId.substring(0, 8)}</TableCell>
                    <TableCell>{new Date(order.date).toLocaleDateString()}</TableCell>
                    <TableCell>{order.farmer.name}</TableCell>
                    <TableCell>Rs. {order.total.toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={order.payment.status === 'Successful' ? 'outline' : 'secondary'} className={order.payment.status === 'Successful' ? 'border-green-600 text-green-700' : ''}>
                        {order.payment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {order.payment.status === 'Awaiting Payment' ? (
                        <Button asChild size="sm">
                          <Link href={`/buyer/payment?orderId=${order.orderId}`}>
                            <CreditCard className="mr-2 h-4 w-4" />
                            Proceed to Pay
                          </Link>
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                          <Download className="mr-2 h-4 w-4" />
                          Download Invoice
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )) : (
                  <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                      No accepted orders yet. Once a farmer accepts your inquiry, it will appear here.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-4xl p-0">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle className="sr-only">Invoice</DialogTitle>
            <DialogClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </DialogClose>
          </DialogHeader>
          <div className="printable-area p-8" id="invoice-content">
            {selectedOrder && <Invoice order={selectedOrder} />}
          </div>
          <div className="p-6 border-t bg-gray-50 sm:rounded-b-lg no-print">
            <Button onClick={handlePrint} className="w-full">
              Print / Save as PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-area,
          .printable-area * {
            visibility: visible;
          }
          .printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none;
          }
        }
      `}</style>
    </>
  );
}
