
'use client';

import { useState } from 'react';
import { useOrders, Order } from '@/hooks/use-inquiries';
import { useAuth, User } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ThumbsDown, ThumbsUp, Truck, Warehouse, User as UserIcon, PackageOpen } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export default function IncomingRequestsPage() {
    const { user } = useAuth() as {user: User};
    const { orders, updateOrderStatus } = useOrders();
    const { toast } = useToast();

    const farmerOrders = orders.filter(o => o.farmerId === user.digitalId);

    const handleAccept = async (orderId: string) => {
        await updateOrderStatus(orderId, 'confirmed');
        toast({
            title: "Order Confirmed",
            description: "The buyer has been notified to complete the payment."
        })
    }

    const handleReject = async (orderId: string) => {
        await updateOrderStatus(orderId, 'cancelled');
        toast({
            variant: 'destructive',
            title: "Order Cancelled",
        })
    }
    
    const getStatusBadge = (status: Order['status']) => {
        switch(status) {
            case 'pending': return <Badge variant="secondary">New Order</Badge>;
            case 'confirmed': return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">Awaiting Payment</Badge>;
            case 'delivered': return <Badge className="bg-green-100 text-green-800 border-green-200">Paid & Delivered</Badge>;
            case 'cancelled': return <Badge variant="destructive">Cancelled</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    }


    return (
        <div className="space-y-6">
             <div>
                <h1 className="text-3xl font-bold tracking-tight">Incoming Orders</h1>
                <p className="text-muted-foreground">
                    Review and respond to purchase orders from buyers.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Your Orders</CardTitle>
                </CardHeader>
                <CardContent>
                    {farmerOrders.length > 0 ? (
                        <Accordion type="single" collapsible className="w-full">
                            {farmerOrders.map(order => (
                                <AccordionItem value={order.id} key={order.id}>
                                    <AccordionTrigger>
                                        <div className="flex justify-between items-center w-full pr-4">
                                            <div className="text-left">
                                                <p className="font-semibold">Order from {order.buyerName}</p>
                                                <p className="text-sm text-muted-foreground">{order.crops.length} item(s) requested</p>
                                            </div>
                                            {getStatusBadge(order.status)}
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <div className="space-y-4 px-2">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                                <div className="flex items-center gap-2"><UserIcon className="h-4 w-4 text-muted-foreground" /> <strong>Buyer:</strong> {order.buyerName} ({order.buyerId.substring(0, 8)}...)</div>
                                                <div className="flex items-center gap-2 col-span-full">
                                                    {order.collectionMode === 'HOME DELIVERY' ? <Truck className="h-4 w-4 text-muted-foreground" /> : <Warehouse className="h-4 w-4 text-muted-foreground" />}
                                                    <strong>Method:</strong> 
                                                    <span className="capitalize">{order.collectionMode.toLowerCase().replace('_', ' ')}</span>
                                                </div>
                                                {order.collectionMode === 'HOME DELIVERY' && (
                                                    <p className="text-muted-foreground col-span-full bg-secondary/30 p-2 rounded-md">
                                                        <strong>Address:</strong> {order.deliveryAddress}
                                                    </p>
                                                )}
                                            </div>
                                            <h4 className="font-semibold mt-4">Requested Items:</h4>
                                            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                                                {order.crops.map(item => (
                                                    <li key={item.produceId}>
                                                        <span className="font-medium text-foreground">{item.cropName}</span>: {item.quantity} kg
                                                    </li>
                                                ))}
                                            </ul>

                                            {order.status === 'pending' && (
                                                <div className="flex gap-4 pt-4 border-t">
                                                    <Button onClick={() => handleAccept(order.id)} className="bg-green-600 hover:bg-green-700">
                                                        <ThumbsUp className="mr-2"/> Confirm Order
                                                    </Button>
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button variant="destructive">
                                                                <ThumbsDown className="mr-2" /> Cancel Order
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                               This will cancel the order request. This action cannot be undone.
                                                            </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                            <AlertDialogCancel>Go Back</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleReject(order.id)}>Confirm Cancellation</AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                </div>
                                            )}
                                        </div>
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    ) : (
                        <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-48">
                            <PackageOpen className="h-12 w-12 mb-4" />
                            <p>You have no incoming orders at the moment.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
