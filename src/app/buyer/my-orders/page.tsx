'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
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
import { Download } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Invoice } from '@/components/invoice';
import type { Order } from '@/components/invoice';

const initialOrders: Order[] = [
  {
    invoiceNumber: 'INV-2025-0001',
    orderId: 'ORD-987654',
    date: '2025-09-29',
    buyer: {
      name: 'Priya Sharma',
      id: 'BUY-12345',
      contact: '+91 9876543210',
      email: 'buyer@krishisetu.com',
      address: '123, Urban Heights, Mumbai, Maharashtra, 400001',
    },
    farmer: {
      name: 'Ramesh Kumar',
      id: 'FARM-67890',
      contact: '+91 9123456789',
      village: 'Pune, Maharashtra',
    },
    items: [
      {
        id: '1',
        crop: 'Tomatoes',
        quantity: '20 kg',
        unitPrice: 25,
        total: 500,
      },
      {
        id: '2',
        crop: 'Wheat',
        quantity: '50 kg',
        unitPrice: 20,
        total: 1000,
      },
    ],
    deliveryCharges: 150,
    payment: {
      mode: 'Online (UPI)',
      transactionId: 'TXN123456789',
      status: 'Successful',
    },
    deliveryDate: '2025-10-01',
    notes: 'Buyer can track order via KrishiSetu app.',
  },
  {
    invoiceNumber: 'INV-2025-0002',
    orderId: 'ORD-987655',
    date: '2025-09-28',
    buyer: {
      name: 'Priya Sharma',
      id: 'BUY-12345',
      contact: '+91 9876543210',
      email: 'buyer@krishisetu.com',
      address: '123, Urban Heights, Mumbai, Maharashtra, 400001',
    },
    farmer: {
      name: 'Sita Devi',
      id: 'FARM-12345',
      contact: '+91 9988776655',
      village: 'Nashik, Maharashtra',
    },
    items: [
      {
        id: '1',
        crop: 'Corn',
        quantity: '100 cobs',
        unitPrice: 10,
        total: 1000,
      },
    ],
    deliveryCharges: 0,
    payment: {
      mode: 'Cash on Pickup',
      transactionId: 'N/A',
      status: 'Pending',
    },
    deliveryDate: '2025-09-30',
    notes: 'Self-pickup from the farm.',
  },
];

export default function MyOrdersPage() {
  const [orders] = useState<Order[]>(initialOrders);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const calculateTotalAmount = (order: Order) => {
    const subtotal = order.items.reduce((acc, item) => acc + item.total, 0);
    return subtotal + order.deliveryCharges;
  };
  
  const handlePrint = () => {
    window.print();
  }

  return (
    <>
      <div className="space-y-6">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
            <p className="text-muted-foreground">
                View your order history and download invoices.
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
                  <TableHead className="text-right">Invoice</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.orderId}>
                    <TableCell className="font-medium">{order.orderId}</TableCell>
                    <TableCell>{order.date}</TableCell>
                    <TableCell>{order.farmer.name}</TableCell>
                    <TableCell>Rs. {calculateTotalAmount(order).toFixed(2)}</TableCell>
                    <TableCell>
                      <Badge variant={order.payment.status === 'Successful' ? 'outline' : 'secondary'} className={order.payment.status === 'Successful' ? 'border-green-600 text-green-700' : ''}>
                        {order.payment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => setSelectedOrder(order)}>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-4xl p-0">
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
            .printable-area, .printable-area * {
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