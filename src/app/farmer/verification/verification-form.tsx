
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState } from 'react';
import { useAuth, User } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';


const verificationSchema = z.object({
  farmerName: z.string().min(2, 'Full name is required.'),
  aadhaarNumber: z.string().regex(/^\d{4}-\d{4}-\d{4}$/, 'Please enter a valid Aadhaar number in XXXX-XXXX-XXXX format.'),
  farmLocation: z.string().min(5, 'Please provide farm location.'),
  farmSize: z.string().min(1, 'Farm size is required.'),
});

type FormValues = z.infer<typeof verificationSchema>;

export function VerificationForm({ onSuccess }: { onSuccess?: () => void }) {
  const { user, updateUserStatus } = useAuth() as { user: User; updateUserStatus: (userId: string, status: User['status']) => Promise<void> };
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      farmerName: user?.name || '',
      aadhaarNumber: '',
      farmLocation: '',
      farmSize: '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user) return;
    setIsLoading(true);

    try {
        await addDoc(collection(db, 'farmerVerifications'), {
            farmerId: user.digitalId,
            farmerName: values.farmerName,
            aadhaarNumber: values.aadhaarNumber,
            farmLocation: values.farmLocation,
            farmSize: values.farmSize,
            status: 'pending',
            adminComments: null,
            submittedAt: serverTimestamp(),
            userId: user.id,
        });

        await updateUserStatus(user.id, 'Pending');
    
        toast({
            title: 'Submission Successful!',
            description: 'Your verification details have been submitted for review.',
        });

        onSuccess?.();
        
    } catch (error) {
        console.error("Verification submission error: ", error);
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: 'Something went wrong. Please try again.',
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="max-h-[80vh] overflow-y-auto p-1 pr-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <h3 className="font-semibold">Step 1: Personal & Farm Details</h3>
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
                 <FormField control={form.control} name="farmerName" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl><Input placeholder="As per your government ID" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="aadhaarNumber" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Aadhaar Number</FormLabel>
                        <FormControl><Input placeholder="XXXX-XXXX-XXXX" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField control={form.control} name="farmLocation" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Farm Location (State)</FormLabel>
                        <FormControl><Input placeholder="e.g., Punjab" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField control={form.control} name="farmSize" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Total Farm Size</FormLabel>
                        <FormControl><Input placeholder="e.g., 5 acres" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
            </div>

             <div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                    Submit for Verification
                </Button>
             </div>
        </form>
      </Form>
    </div>
  );
}
