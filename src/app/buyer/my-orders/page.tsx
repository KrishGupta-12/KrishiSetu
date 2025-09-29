
'use client';

import { useState } from 'react';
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
import { useOrders, Order } from '@/hooks/use-inquiries';
import { useAuth } from '@/hooks/use-auth';

export default function MyOrdersPage() {
  const { orders } = useOrders();
  const { user } = useAuth();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const getStatusBadge = (status: Order['status']) => {
      switch(status) {
          case 'pending': return <Badge variant="secondary">Pending Farmer Confirmation</Badge>;
          case 'confirmed': return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">Awaiting Payment</Badge>;
          case 'delivered': return <Badge className="bg-green-100 text-green-800 border-green-200">Delivered</Badge>;
          case 'cancelled': return <Badge variant="destructive">Cancelled</Badge>;
          default: return <Badge>{status}</Badge>;
      }
  }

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
                    <TableCell>{order.createdAt.toDate().toLocaleDateString()}</TableCell>
                    <TableCell>{order.farmerId}</TableCell>
                    <TableCell>Rs. {order.totalPayable.toFixed(2)}</TableCell>
                    <TableCell>
                      {getStatusBadge(order.status)}
                    </TableCell>
                    <TableCell className="text-right">
                      {order.status === 'confirmed' ? (
                        <Button asChild size="sm">
                          <Link href={`/buyer/payment?orderId=${order.id}`}>
                            <CreditCard className="mr-2 h-4 w-4" />
                            Proceed to Pay
                          </Link>
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)} disabled={order.status !== 'delivered'}>
                          <Download className="mr-2 h-4 w-4" />
                          Invoice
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
            {selectedOrder && <p>Invoice component needs to be updated for new 'Order' type</p>}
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
