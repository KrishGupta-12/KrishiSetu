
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
import { useAuth } from '@/hooks/use-auth';
import type { Order } from '@/hooks/use-inquiries';


interface InvoiceProps {
  order: Order;
}

export function Invoice({ order }: InvoiceProps) {
  const { user } = useAuth();
  
  if (!user) return null;

  return (
    <div className="p-8 bg-white text-black max-w-4xl mx-auto rounded-lg shadow-lg font-sans">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <Logo className="h-10" />
        <div className="text-right">
          <h1 className="text-3xl font-bold text-gray-800">Purchase Invoice</h1>
          <p className="text-gray-600">Invoice No.: {order.id.substring(0, 8).toUpperCase()}</p>
          <p className="text-gray-600">Date: {order.createdAt.toDate().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
          <p className="text-gray-600">Order ID: {order.id}</p>
        </div>
      </div>

      <Separator className="my-8" />

      {/* Buyer & Farmer Details */}
      <div className="grid grid-cols-2 gap-8 mb-8 text-sm">
        <div>
          <h2 className="font-bold text-gray-700 mb-2">Buyer Details</h2>
          <p><strong>{user.name}</strong></p>
          <p className="text-gray-600">Buyer ID: {user.digitalId}</p>
          <p className="text-gray-600">Email: {user.email}</p>
          <p className="text-gray-600 mt-2"><strong>Delivery Address:</strong></p>
          <p className="text-gray-600">{order.deliveryAddress || order.collectionMode}</p>
        </div>
        <div>
          <h2 className="font-bold text-gray-700 mb-2">Farmer Details</h2>
          <p><strong>Farmer ID: {order.farmerId}</strong></p>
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
              <TableHead>Quantity (kg)</TableHead>
              <TableHead className="text-right">Unit Price (Rs.)</TableHead>
              <TableHead className="text-right">Total (Rs.)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.crops.map((item, index) => (
              <TableRow key={item.produceId}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{item.cropName}</TableCell>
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
        <div className="w-1/2 text-sm">
             <Table>
                <TableBody>
                    <TableRow>
                        <TableCell className="text-gray-600">Subtotal (Crops)</TableCell>
                        <TableCell className="text-right font-medium">Rs. {order.subtotal.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-gray-600">Delivery Charges</TableCell>
                        <TableCell className="text-right font-medium">Rs. {order.deliveryCharges.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-gray-600">Platform Service Fee (2%)</TableCell>
                        <TableCell className="text-right font-medium">Rs. {order.platformFee.toFixed(2)}</TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell className="text-gray-600">GST/Taxes</TableCell>
                        <TableCell className="text-right font-medium">Rs. {order.taxAmount.toFixed(2)}</TableCell>
                    </TableRow>
                    <TableRow className="font-bold text-base bg-gray-50">
                        <TableCell>Total Paid</TableCell>
                        <TableCell className="text-right">Rs. {order.totalPayable.toFixed(2)}</TableCell>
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
           <p className="text-gray-600"><strong>Payment Mode:</strong> {order.paymentMode}</p>
           <p className="text-gray-600"><strong>Transaction ID:</strong> {order.transactionId}</p>
           <div className="flex items-center gap-2 mt-1">
                <strong>Status:</strong>
                <span className="flex items-center gap-1 text-green-600 font-semibold">
                    <CheckCircle className="h-4 w-4"/> Paid
                </span>
           </div>
        </div>
        <div>
            <h2 className="font-bold text-gray-700 mb-2">Delivery Details</h2>
            <p className="text-gray-600"><strong>Status:</strong> <span className="capitalize">{order.status}</span></p>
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
