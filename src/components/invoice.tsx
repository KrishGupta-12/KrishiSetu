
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
    digitalId: string;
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
    requestedQuantity: number;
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
    const platformFee = subtotal * 0.02;
    const taxes = (subtotal + platformFee) * 0.05;
    const totalPayable = subtotal + order.deliveryCharges + platformFee + taxes;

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
          <p className="text-gray-600">Buyer ID: {order.buyer.digitalId}</p>
          <p className="text-gray-600">Contact: {order.buyer.contact}</p>
          <p className="text-gray-600">Email: {order.buyer.email}</p>
          <p className="text-gray-600 mt-2"><strong>Delivery Address:</strong></p>
          <p className="text-gray-600">{order.buyer.address}</p>
        </div>
        <div>
          <h2 className="font-bold text-gray-700 mb-2">Farmer Details</h2>
          <p><strong>{order.farmer.name}</strong></p>
          <p className="text-gray-600">Farmer ID: {order.farmer.id}</p>
          <p className="text-gray-600">Contact: 'N/A'</p>
          <p className="text-gray-600">Village: 'N/A'</p>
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
                <TableCell>{item.requestedQuantity} ({item.quantity.split(" ")[1]})</TableCell>
                <TableCell className="text-right">{item.unitPrice.toFixed(2)}</TableCell>
                <TableCell className="text-right">{item.total.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {/* Totals Section */}
      <div className="flex justify-end mt-4">
        <div className="w-1/2 text-sm">
             <Table>
                <TableBody>
                    <TableRow>
                        <TableCell className="text-gray-600">Subtotal (Crops)</TableCell>
                        <TableCell className="text-right font-medium">Rs. {subtotal.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-gray-600">Delivery Charges</TableCell>
                        <TableCell className="text-right font-medium">Rs. {order.deliveryCharges.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-gray-600">Platform Service Fee (2%)</TableCell>
                        <TableCell className="text-right font-medium">Rs. {platformFee.toFixed(2)}</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell className="text-gray-600">GST/Taxes (5%)</TableCell>
                        <TableCell className="text-right font-medium">Rs. {taxes.toFixed(2)}</TableCell>
                    </TableRow>
                    <TableRow className="font-bold text-base bg-gray-50">
                        <TableCell>Total Payable</TableCell>
                        <TableCell className="text-right">Rs. {totalPayable.toFixed(2)}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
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
