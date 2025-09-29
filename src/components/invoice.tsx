'use client';

import { Logo } from '@/components/logo';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { CheckCircle } from 'lucide-react';

export interface Order {
  invoiceNumber: string;
  orderId: string;
  date: string;
  buyer: {
    name: string;
    id: string;
    contact: string;
    email: string;
    address: string;
  };
  farmer: {
    name: string;
    id: string;
    contact: string;
    village: string;
  };
  items: {
    id: string;
    crop: string;
    quantity: string;
    unitPrice: number;
    total: number;
  }[];
  deliveryCharges: number;
  payment: {
    mode: string;
    transactionId: string;
    status: string;
  };
  deliveryDate: string;
  notes: string;
}

interface InvoiceProps {
  order: Order;
}

export function Invoice({ order }: InvoiceProps) {
    const subtotal = order.items.reduce((acc, item) => acc + item.total, 0);
    const totalPayable = subtotal + order.deliveryCharges;

  return (
    <div className="p-8 bg-white text-black max-w-4xl mx-auto rounded-lg shadow-lg font-sans">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <Logo className="h-10" />
        <div className="text-right">
          <h1 className="text-3xl font-bold text-gray-800">Purchase Invoice</h1>
          <p className="text-gray-600">Invoice No.: {order.invoiceNumber}</p>
          <p className="text-gray-600">Date: {new Date(order.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
          <p className="text-gray-600">Order ID: {order.orderId}</p>
        </div>
      </div>

      <Separator className="my-8" />

      {/* Buyer & Farmer Details */}
      <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
        <div>
          <h2 className="font-bold text-gray-700 mb-2">Buyer Details</h2>
          <p><strong>{order.buyer.name}</strong></p>
          <p className="text-gray-600">Buyer ID: {order.buyer.id}</p>
          <p className="text-gray-600">Contact: {order.buyer.contact}</p>
          <p className="text-gray-600">Email: {order.buyer.email}</p>
          <p className="text-gray-600 mt-2"><strong>Delivery Address:</strong></p>
          <p className="text-gray-600">{order.buyer.address}</p>
        </div>
        <div>
          <h2 className="font-bold text-gray-700 mb-2">Farmer Details</h2>
          <p><strong>{order.farmer.name}</strong></p>
          <p className="text-gray-600">Farmer ID: {order.farmer.id}</p>
          <p className="text-gray-600">Contact: {order.farmer.contact}</p>
          <p className="text-gray-600">Village: {order.farmer.village}</p>
        </div>
      </div>

      {/* Order Summary Table */}
      <div>
        <h2 className="font-bold text-gray-700 mb-2">Order Summary</h2>
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-100">
              <TableHead className="w-[50px]">Item No.</TableHead>
              <TableHead>Crop/Product</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead className="text-right">Unit Price (Rs.)</TableHead>
              <TableHead className="text-right">Total (Rs.)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.items.map((item, index) => (
              <TableRow key={item.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{item.crop}</TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell className="text-right">{item.unitPrice.toFixed(2)}</TableCell>
                <TableCell className="text-right">{item.total.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {/* Totals Section */}
      <div className="flex justify-end mt-4">
        <div className="w-1/3 text-sm">
            <div className="flex justify-between py-1">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">Rs. {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1">
                <span className="text-gray-600">Delivery Charges:</span>
                <span className="font-medium">Rs. {order.deliveryCharges.toFixed(2)}</span>
            </div>
            <Separator className="my-2"/>
            <div className="flex justify-between py-1 font-bold text-base">
                <span>Total Payable:</span>
                <span>Rs. {totalPayable.toFixed(2)}</span>
            </div>
        </div>
      </div>

       <Separator className="my-8" />

      {/* Payment & Delivery Details */}
      <div className="grid grid-cols-2 gap-8 text-sm">
        <div>
           <h2 className="font-bold text-gray-700 mb-2">Payment Details</h2>
           <p className="text-gray-600"><strong>Payment Mode:</strong> {order.payment.mode}</p>
           <p className="text-gray-600"><strong>Transaction ID:</strong> {order.payment.transactionId}</p>
           <div className="flex items-center gap-2 mt-1">
                <strong>Status:</strong>
                <span className="flex items-center gap-1 text-green-600 font-semibold">
                    <CheckCircle className="h-4 w-4"/> {order.payment.status}
                </span>
           </div>
        </div>
        <div>
            <h2 className="font-bold text-gray-700 mb-2">Delivery Details</h2>
            <p className="text-gray-600"><strong>Expected Delivery:</strong> {new Date(order.deliveryDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
            <p className="text-gray-600 mt-2"><strong>Notes:</strong> {order.notes}</p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-16 text-center text-xs text-gray-500 border-t pt-4">
          <p>This is a computer-generated invoice from KrishiSetu.</p>
          <p className="font-semibold">Empowering Farmers • Connecting Buyers • Building Trust</p>
          <p>www.krishisetu.com</p>
      </div>

    </div>
  );
}