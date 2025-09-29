
'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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
import type { User } from '@/hooks/use-auth';
import type { Order } from '@/hooks/use-inquiries';

export interface FarmerDetails {
    name: string;
    contact: string;
    city: string;
    state: string;
    trustScore: number;
}

interface FarmerData {
    name: string;
    contact: string;
    city: string;
    state: string;
}

interface TrustScore {
    trustScore: number;
}

interface InvoiceProps {
  order: Order;
  user: User;
  farmerId: string;
}

export function Invoice({ order, user, farmerId }: InvoiceProps) {
  const [farmerDetails, setFarmerDetails] = useState<FarmerDetails | null>(null);

  useEffect(() => {
    const fetchFarmerDetails = async () => {
        if (!farmerId) return;
        try {
            const farmerRef = doc(db, 'farmers', farmerId);
            const farmerSnap = await getDoc(farmerRef);

            let farmerData: FarmerData = { name: 'N/A', contact: 'N/A', city: 'N/A', state: 'N/A' };
            if (farmerSnap.exists()) {
                farmerData = farmerSnap.data() as FarmerData;
            }

            const trustScoreRef = doc(db, 'trustScores', farmerId);
            const trustScoreSnap = await getDoc(trustScoreRef);
            let score = 0;
            if (trustScoreSnap.exists()) {
                score = (trustScoreSnap.data() as TrustScore).trustScore;
            }

            setFarmerDetails({
                ...farmerData,
                trustScore: score
            });

        } catch (error) {
            console.error("Failed to fetch farmer details for invoice:", error);
        }
    };

    fetchFarmerDetails();
  }, [farmerId]);


  return (
    <div className="p-6 bg-white text-black font-sans text-xs">
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <Logo className="h-8" />
        <div className="text-right">
          <h1 className="text-2xl font-bold text-gray-800">Purchase Invoice</h1>
          <p className="text-gray-600 text-xs">Invoice No.: INV-{order.createdAt.toDate().getFullYear()}-{String(order.id).substring(0, 4).toUpperCase()}</p>
          <p className="text-gray-600 text-xs">Date: {order.createdAt.toDate().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
          <p className="text-gray-600 text-xs">Order ID: {order.id.substring(0, 8).toUpperCase()}</p>
        </div>
      </div>

      <Separator className="my-6" />

      {/* Buyer & Farmer Details */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div>
          <h2 className="font-bold text-gray-700 mb-1">Buyer Details</h2>
          <p><strong>{user.name}</strong></p>
          <p className="text-gray-600">Buyer ID: {user.digitalId}</p>
          {user.primaryAddress?.contactPhone && <p className="text-gray-600">Contact: {user.primaryAddress.contactPhone}</p>}
          <p className="text-gray-600">Email: {user.email}</p>
          <p className="text-gray-600 mt-1"><strong>Delivery Address:</strong></p>
          <p className="text-gray-600">{order.deliveryAddress || 'Self-pickup at farm location'}</p>
        </div>
        <div>
          <h2 className="font-bold text-gray-700 mb-1">Farmer Details</h2>
          {farmerDetails ? (
            <>
                <p><strong>{farmerDetails.name}</strong></p>
                <p className="text-gray-600">Farmer ID: {order.farmerId}</p>
                <p className="text-gray-600">Contact: {farmerDetails.contact}</p>
                 <p className="text-gray-600">Location: {farmerDetails.city}, {farmerDetails.state}</p>
                <p className="text-gray-600">Trust Score: <strong>{farmerDetails.trustScore}/100</strong></p>
            </>
          ) : (
             <p className="text-gray-500">Loading farmer details...</p>
          )}
        </div>
      </div>

      {/* Order Summary Table */}
      <div>
        <h2 className="font-bold text-gray-700 mb-2">Order Summary</h2>
        <Table className="text-xs">
          <TableHeader>
            <TableRow className="bg-gray-100">
              <TableHead className="w-[40px] text-xs">Item No.</TableHead>
              <TableHead className="text-xs">Crop/Product</TableHead>
              <TableHead className="text-center text-xs">Quantity</TableHead>
              <TableHead className="text-right text-xs">Unit Price (₹)</TableHead>
              <TableHead className="text-right text-xs">Total (₹)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.crops.map((item, index) => (
              <TableRow key={item.produceId}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{item.cropName}</TableCell>
                <TableCell className="text-center">{item.quantity} kg</TableCell>
                <TableCell className="text-right">{item.unitPrice.toFixed(2)}</TableCell>
                <TableCell className="text-right">{item.total.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {/* Totals Section */}
      <div className="flex justify-end mt-4">
        <div className="w-1/2">
             <Table className="text-xs">
                <TableBody>
                    <TableRow>
                        <TableCell className="text-gray-600">Subtotal</TableCell>
                        <TableCell className="text-right font-medium">₹{order.subtotal.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-gray-600">Delivery Charges</TableCell>
                        <TableCell className="text-right font-medium">₹{order.deliveryCharges.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-gray-600">Platform Fee</TableCell>
                        <TableCell className="text-right font-medium">₹{order.platformFee.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-gray-600">Taxes</TableCell>
                        <TableCell className="text-right font-medium">₹{order.taxAmount.toFixed(2)}</TableCell>
                    </TableRow>
                    <TableRow className="font-bold text-sm bg-gray-50">
                        <TableCell>Total Payable</TableCell>
                        <TableCell className="text-right">₹{order.totalPayable.toFixed(2)}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
      </div>

       <Separator className="my-6" />

      {/* Payment & Delivery Details */}
      <div className="grid grid-cols-2 gap-6">
        <div>
           <h2 className="font-bold text-gray-700 mb-2">Payment Details</h2>
           <p className="text-gray-600"><strong>Payment Mode:</strong> {order.paymentMode}</p>
           <p className="text-gray-600"><strong>Transaction ID:</strong> {order.transactionId || 'N/A'}</p>
           <div className="flex items-center gap-2 mt-1">
                <strong>Status:</strong>
                <span className="flex items-center gap-1 text-green-600 font-semibold">
                    <CheckCircle className="h-4 w-4"/> Successful
                </span>
           </div>
        </div>
        <div>
            <h2 className="font-bold text-gray-700 mb-2">Additional Info</h2>
            <p className="text-gray-600"><strong>Delivery Date:</strong> {new Date(order.createdAt.toDate().getTime() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
            <p className="text-gray-600"><strong>Notes:</strong> Buyer can track order via KrishiSetu app.</p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-12 text-center text-[10px] text-gray-500 border-t pt-4">
          <p>This is a computer-generated invoice from KrishiSetu.</p>
          <p className="font-semibold">Empowering Farmers • Connecting Buyers • Building Trust</p>
          <p>www.krishisetu.com</p>
      </div>

    </div>
  );
}
