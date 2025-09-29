'use client'

import { useState } from 'react';
import { useInquiries, Inquiry } from '@/hooks/use-inquiries';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Check, X, PackageOpen, ThumbsDown, ThumbsUp, Truck, Warehouse, Phone, User, CircleDollarSign } from 'lucide-react';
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from '@/components/ui/textarea';


const rejectionReasons = [
    "Stock unavailable",
    "Price not acceptable",
    "Buyer location too far",
    "Logistics issue",
    "Other",
]

export default function IncomingRequestsPage() {
    const { user } = useAuth();
    const { inquiries, updateInquiryStatus } = useInquiries();
    const { toast } = useToast();
    const [selectedRejectReason, setSelectedRejectReason] = useState(rejectionReasons[0]);
    const [otherRejectReason, setOtherRejectReason] = useState("");

    // This logic is simplified. In a real app, you'd check if any of the items in the inquiry belong to the current farmer.
    const farmerInquiries = inquiries.filter(inquiry => 
        inquiry.items.some(item => {
            // A real app would have a robust mapping of produce to farmer. Here we use name as a proxy.
            return item.farmerName === user?.name;
        })
    );

    const handleAccept = (inquiryId: string) => {
        updateInquiryStatus(inquiryId, 'Accepted');
        toast({
            title: "Request Accepted",
            description: "The buyer has been notified to complete the payment."
        })
    }

    const handleReject = (inquiryId: string) => {
        const reason = selectedRejectReason === 'Other' ? otherRejectReason : selectedRejectReason;
        if (!reason) {
            toast({ variant: 'destructive', title: "Please provide a reason for rejection."});
            return;
        }
        updateInquiryStatus(inquiryId, 'Rejected', reason);
        toast({
            variant: 'destructive',
            title: "Request Rejected",
        })
    }
    
    const getStatusBadge = (status: Inquiry['status']) => {
        switch(status) {
            case 'Pending': return <Badge variant="secondary">Pending</Badge>;
            case 'Accepted': return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200 flex items-center gap-1"><CircleDollarSign className="h-3 w-3" /> Awaiting Payment</Badge>;
            case 'Paid': return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">Paid</Badge>;
            case 'Rejected': return <Badge variant="destructive">Rejected</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    }


    return (
        <div className="space-y-6">
             <div>
                <h1 className="text-3xl font-bold tracking-tight">Incoming Requests</h1>
                <p className="text-muted-foreground">
                    Review and respond to purchase inquiries from buyers.
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Your Inquiries</CardTitle>
                </CardHeader>
                <CardContent>
                    {farmerInquiries.length > 0 ? (
                        <Accordion type="single" collapsible className="w-full">
                            {farmerInquiries.map(inquiry => (
                                <AccordionItem value={inquiry.id} key={inquiry.id}>
                                    <AccordionTrigger>
                                        <div className="flex justify-between items-center w-full pr-4">
                                            <div className="text-left">
                                                <p className="font-semibold">Inquiry from {inquiry.buyerName}</p>
                                                <p className="text-sm text-muted-foreground">{inquiry.items.length} item(s) requested</p>
                                            </div>
                                            {getStatusBadge(inquiry.status)}
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <div className="space-y-4 px-2">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                                <div className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" /> <strong>Buyer:</strong> {inquiry.buyerName}</div>
                                                <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-muted-foreground" /> <strong>Phone:</strong> {inquiry.phone}</div>
                                                <div className="flex items-center gap-2 col-span-full">
                                                    {inquiry.deliveryMethod === 'delivery' ? <Truck className="h-4 w-4 text-muted-foreground" /> : <Warehouse className="h-4 w-4 text-muted-foreground" />}
                                                    <strong>Method:</strong> 
                                                    <span className="capitalize">{inquiry.deliveryMethod}</span>
                                                </div>
                                                {inquiry.deliveryMethod === 'delivery' && (
                                                    <p className="text-muted-foreground col-span-full bg-secondary/30 p-2 rounded-md">
                                                        <strong>Address:</strong> {inquiry.deliveryAddress}
                                                    </p>
                                                )}
                                            </div>
                                            <h4 className="font-semibold mt-4">Requested Items:</h4>
                                            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                                                {inquiry.items.map(item => (
                                                    <li key={item.produceId}>
                                                        <span className="font-medium text-foreground">{item.cropName}</span>: {item.requestedQuantity} (Available: {item.quantity})
                                                    </li>
                                                ))}
                                            </ul>
                                             {inquiry.rejectionReason && (
                                                <p className="text-destructive text-sm italic">
                                                    <strong>Rejection Reason:</strong> {inquiry.rejectionReason}
                                                </p>
                                            )}

                                            {inquiry.status === 'Pending' && (
                                                <div className="flex gap-4 pt-4 border-t">
                                                    <Button onClick={() => handleAccept(inquiry.id)} className="bg-green-600 hover:bg-green-700">
                                                        <ThumbsUp className="mr-2"/> Accept
                                                    </Button>
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button variant="destructive">
                                                                <ThumbsDown className="mr-2" /> Reject
                                                            </Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                            <AlertDialogTitle>Reason for Rejection</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                Please select a reason for rejecting this inquiry. This helps us provide better feedback to the buyer.
                                                            </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <div className="py-4 space-y-4">
                                                                <RadioGroup defaultValue={selectedRejectReason} onValueChange={setSelectedRejectReason}>
                                                                    {rejectionReasons.map(reason => (
                                                                        <div key={reason} className="flex items-center space-x-2">
                                                                            <RadioGroupItem value={reason} id={reason} />
                                                                            <Label htmlFor={reason}>{reason}</Label>
                                                                        </div>
                                                                    ))}
                                                                </RadioGroup>
                                                                {selectedRejectReason === 'Other' && (
                                                                    <Textarea 
                                                                        placeholder="Please specify the reason"
                                                                        value={otherRejectReason}
                                                                        onChange={(e) => setOtherRejectReason(e.target.value)}
                                                                    />
                                                                )}
                                                            </div>
                                                            <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleReject(inquiry.id)}>Confirm Rejection</AlertDialogAction>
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
                            <p>You have no incoming inquiries at the moment.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
