

'use client';

import { useEffect, useState } from 'react';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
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
    phone: string;
    city: string;
    state: string;
    trustScore: number;
}

interface TrustScore {
    trustScore: number;
}

interface InvoiceProps {
  order: Order;
  user: User;
  farmerId: string; // This is the digitalId
}

export function Invoice({ order, user, farmerId }: InvoiceProps) {
  const [farmerDetails, setFarmerDetails] = useState<FarmerDetails | null>(null);

  useEffect(() => {
    const fetchFarmerDetails = async () => {
        if (!farmerId) return;
        try {
            const usersQuery = query(collection(db, 'users'), where('digitalId', '==', farmerId));
            const usersSnap = await getDocs(usersQuery);
            
            let farmerData: User | null = null;
            if (!usersSnap.empty) {
                farmerData = usersSnap.docs[0].data() as User;
            } else {
                 console.error("No user found with digitalId:", farmerId);
            }

            const trustScoreRef = doc(db, 'trustScores', farmerId);
            const trustScoreSnap = await getDoc(trustScoreRef);
            let score = 0;
            if (trustScoreSnap.exists()) {
                score = (trustScoreSnap.data() as TrustScore).trustScore;
            }

            if (farmerData) {
                setFarmerDetails({
                    name: farmerData.name,
                    phone: farmerData.phone || 'N/A',
                    city: farmerData.city || 'N/A',
                    state: farmerData.state || 'N/A',
                    trustScore: score
                });
            } else {
                 setFarmerDetails({ name: 'N/A', phone: 'N/A', city: 'N/A', state: 'N/A', trustScore: 0 });
            }

        } catch (error) {
            console.error("Failed to fetch farmer details for invoice:", error);
            setFarmerDetails({ name: 'N/A', phone: 'N/A', city: 'N/A', state: 'N/A', trustScore: 0 });
        }
    };

    fetchFarmerDetails();
  }, [farmerId]);


  return (
    <div className="p-4 bg-white text-black font-sans text-[10px]">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <Logo className="h-6" />
        <div className="text-right">
          <h1 className="text-xl font-bold text-gray-800">Purchase Invoice</h1>
          <p className="text-gray-600 text-[10px]">Invoice No.: INV-{order.createdAt.toDate().getFullYear()}-{String(order.id).substring(0, 4).toUpperCase()}</p>
          <p className="text-gray-600 text-[10px]">Date: {order.createdAt.toDate().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
          <p className="text-gray-600 text-[10px]">Order ID: {order.id.substring(0, 8).toUpperCase()}</p>
        </div>
      </div>

      <Separator className="my-4" />

      {/* Buyer & Farmer Details */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <h2 className="font-bold text-gray-700 mb-1 text-xs">Buyer Details</h2>
          <p><strong>{user.name}</strong></p>
          <p className="text-gray-600">Buyer ID: {user.digitalId}</p>
          {user.primaryAddress?.contactPhone && <p className="text-gray-600">Contact: {user.primaryAddress.contactPhone}</p>}
          <p className="text-gray-600">Email: {user.email}</p>
          <p className="text-gray-600 mt-1"><strong>Delivery Address:</strong></p>
          <p className="text-gray-600">{order.deliveryAddress || 'Self-pickup at farm location'}</p>
        </div>
        <div>
          <h2 className="font-bold text-gray-700 mb-1 text-xs">Farmer Details</h2>
          {farmerDetails ? (
            <>
                <p><strong>{farmerDetails.name}</strong></p>
                <p className="text-gray-600">Farmer ID: {order.farmerId}</p>
                <p className="text-gray-600">Contact: {farmerDetails.phone}</p>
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
        <h2 className="font-bold text-gray-700 mb-2 text-xs">Order Summary</h2>
        <Table className="text-[10px]">
          <TableHeader>
            <TableRow className="bg-gray-100">
              <TableHead className="w-[30px] text-[10px] p-1">Item No.</TableHead>
              <TableHead className="text-[10px] p-1">Crop/Product</TableHead>
              <TableHead className="text-center text-[10px] p-1">Quantity</TableHead>
              <TableHead className="text-right text-[10px] p-1">Unit Price (Rs. )</TableHead>
              <TableHead className="text-right text-[10px] p-1">Total (Rs. )</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {order.crops.map((item, index) => (
              <TableRow key={item.produceId}>
                <TableCell className="p-1">{index + 1}</TableCell>
                <TableCell className="p-1">{item.cropName}</TableCell>
                <TableCell className="text-center p-1">{item.quantity} kg</TableCell>
                <TableCell className="text-right p-1">{item.unitPrice.toFixed(2)}</TableCell>
                <TableCell className="text-right p-1">{item.total.toFixed(2)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {/* Totals Section */}
      <div className="flex justify-end mt-2">
        <div className="w-1/2">
             <Table className="text-[10px]">
                <TableBody>
                    <TableRow>
                        <TableCell className="text-gray-600 p-1">Subtotal</TableCell>
                        <TableCell className="text-right font-medium p-1">Rs. {order.subtotal.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-gray-600 p-1">Delivery Charges</TableCell>
                        <TableCell className="text-right font-medium p-1">Rs. {order.deliveryCharges.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-gray-600 p-1">Platform Fee</TableCell>
                        <TableCell className="text-right font-medium p-1">Rs. {order.platformFee.toFixed(2)}</TableCell>
                    </TableRow>
                     <TableRow>
                        <TableCell className="text-gray-600 p-1">Taxes</TableCell>
                        <TableCell className="text-right font-medium p-1">Rs. {order.taxAmount.toFixed(2)}</TableCell>
                    </TableRow>
                    <TableRow className="font-bold text-xs bg-gray-50">
                        <TableCell className="p-1">Total Payable</TableCell>
                        <TableCell className="text-right p-1">Rs. {order.totalPayable.toFixed(2)}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
      </div>

       <Separator className="my-4" />

      {/* Payment & Delivery Details */}
      <div className="grid grid-cols-2 gap-4 text-[10px]">
        <div>
           <h2 className="font-bold text-gray-700 mb-1 text-xs">Payment Details</h2>
           <p className="text-gray-600"><strong>Payment Mode:</strong> {order.paymentMode}</p>
           <p className="text-gray-600"><strong>Transaction ID:</strong> {order.transactionId || 'N/A'}</p>
           <div className="flex items-center gap-2 mt-1">
                <strong>Status:</strong>
                <span className="flex items-center gap-1 text-green-600 font-semibold">
                    <CheckCircle className="h-3 w-3"/> Successful
                </span>
           </div>
        </div>
        <div>
            <h2 className="font-bold text-gray-700 mb-1 text-xs">Additional Info</h2>
            <p className="text-gray-600"><strong>Delivery Date:</strong> {new Date(order.createdAt.toDate().getTime() + 4 * 24 * 60 * 60 * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
            <p className="text-gray-600"><strong>Notes:</strong> Buyer can track order via KrishiSetu app.</p>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-[8px] text-gray-500 border-t pt-2">
          <p>This is a computer-generated invoice from KrishiSetu.</p>
          <p className="font-semibold">Empowering Farmers • Connecting Buyers • Building Trust</p>
          <p>www.krishisetu.com</p>
      </div>

    </div>
  );
}
