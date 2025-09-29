
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Image from 'next/image';
import { useState, useRef } from 'react';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { db, storage } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const verificationSchema = z.object({
  farmerName: z.string().min(2, 'Full name is required.'),
  aadhaarNumber: z.string().regex(/^\d{4}-\d{4}-\d{4}$/, 'Please enter a valid Aadhaar number in XXXX-XXXX-XXXX format.'),
  farmLocation: z.string().min(5, 'Please provide farm location.'),
  farmSize: z.string().min(1, 'Farm size is required.'),
  farmerPhoto: z.any().refine(file => file, 'Your photo is required.'),
  farmPhoto: z.any().refine(file => file, 'A photo of your farm is required.'),
  farmerGovIdPhoto: z.any().refine(file => file, 'A photo of your Government ID is required.'),
});

type FormValues = z.infer<typeof verificationSchema>;

export function VerificationForm({ onSuccess }: { onSuccess?: () => void }) {
  const { user, updateUserStatus } = useAuth() as { user: User; updateUserStatus: (userId: string, status: User['status']) => Promise<void> };
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [previews, setPreviews] = useState({
    farmerPhoto: null as string | null,
    farmPhoto: null as string | null,
    farmerGovIdPhoto: null as string | null,
  });

  const farmerPhotoRef = useRef<HTMLInputElement>(null);
  const farmPhotoRef = useRef<HTMLInputElement>(null);
  const farmerGovIdPhotoRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      farmerName: user?.name || '',
      aadhaarNumber: '',
      farmLocation: '',
      farmSize: '',
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof typeof previews) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
        setPreviews(prev => ({ ...prev, [fieldName]: reader.result as string }));
        form.setValue(fieldName as any, file);
    };
    reader.readAsDataURL(file);
  };

  const uploadFile = async (file: File, path: string): Promise<string> => {
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    return getDownloadURL(snapshot.ref);
  };

  const onSubmit = async (values: FormValues) => {
    if (!user) return;
    setIsLoading(true);

    try {
        const basePath = `verifications/${user.id}`;
        const farmerPhotoURL = await uploadFile(values.farmerPhoto, `${basePath}/farmerPhoto.jpg`);
        const farmPhotoURL = await uploadFile(values.farmPhoto, `${basePath}/farmPhoto.jpg`);
        const farmerGovIdPhotoURL = await uploadFile(values.farmerGovIdPhoto, `${basePath}/farmerGovIdPhoto.jpg`);

        await addDoc(collection(db, 'farmerVerifications'), {
            farmerId: user.digitalId,
            farmerName: values.farmerName,
            aadhaarNumber: values.aadhaarNumber,
            farmLocation: values.farmLocation,
            farmSize: values.farmSize,
            farmerPhotoURL,
            farmPhotoURL,
            farmerGovIdPhotoURL,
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
  
  const FileUploadBox = ({
    title,
    description,
    preview,
    inputRef,
    fieldName,
  }: {title: string, description: string, preview: string | null, inputRef: React.RefObject<HTMLInputElement>, fieldName: keyof typeof previews }) => (
    <div className="space-y-2">
        <Label>{title}</Label>
         <div
            className="relative aspect-video w-full border-2 border-dashed border-muted-foreground/50 rounded-lg flex items-center justify-center cursor-pointer hover:bg-accent/10 transition-colors p-2"
            onClick={() => inputRef.current?.click()}
        >
        {preview ? (
             <Image src={preview} alt={`${title} preview`} fill objectFit="contain" className="rounded-lg"/>
        ) : (
            <div className="text-center text-muted-foreground">
                <Upload className="mx-auto h-8 w-8" />
                <p className="text-sm">{description}</p>
            </div>
        )}
        </div>
        <Input
            ref={inputRef}
            type="file"
            className="hidden"
            onChange={(e) => handleFileChange(e, fieldName)}
            accept="image/*"
        />
        <FormMessage>{form.formState.errors[fieldName as keyof FormValues]?.message as string}</FormMessage>
    </div>
  )

  return (
    <div className="max-h-[80vh] overflow-y-auto p-1">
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

            <h3 className="font-semibold">Step 2: Document Upload</h3>
            <p className="text-sm text-muted-foreground -mt-4">Please provide clear photos.</p>
             <div className="grid md:grid-cols-3 gap-8">
                <FileUploadBox 
                    title="Your Photo"
                    description="Click to upload a clear selfie"
                    preview={previews.farmerPhoto}
                    inputRef={farmerPhotoRef}
                    fieldName="farmerPhoto"
                />
                <FileUploadBox 
                    title="Farm Photo"
                    description="Upload a picture of your farm"
                    preview={previews.farmPhoto}
                    inputRef={farmPhotoRef}
                    fieldName="farmPhoto"
                />
                <FileUploadBox 
                    title="Government ID"
                    description="e.g., Aadhaar Card, Voter ID"
                    preview={previews.farmerGovIdPhoto}
                    inputRef={farmerGovIdPhotoRef}
                    fieldName="farmerGovIdPhoto"
                />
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
