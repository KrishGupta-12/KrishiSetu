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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, Camera, Loader2 } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Label } from '@/components/ui/label';
import { db, storage } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

const verificationSchema = z.object({
  fullName: z.string().min(2, 'Full name is required.'),
  location: z.string().min(5, 'Please provide a detailed location.'),
  farmingSince: z.string().min(4, 'Please enter a valid year.'),
  landSize: z.string().min(1, 'Land size is required.'),
  mainCrops: z.string().min(3, 'List at least one crop.'),
  idPhoto: z.any().refine(file => file, 'ID photo is required.'),
  farmerPhoto: z.any().refine(file => file, 'Your photo is required.'),
  farmPhotos: z.any().refine(files => files?.length > 0, 'At least one farm photo is required.'),
});

type FormValues = z.infer<typeof verificationSchema>;

export default function VerificationPage() {
  const { user, updateUserStatus } = useAuth() as { user: User; updateUserStatus: (userId: string, status: User['status']) => Promise<void> };
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const [previews, setPreviews] = useState({
    idPhoto: null as string | null,
    farmerPhoto: null as string | null,
    farmPhotos: [] as string[],
  });

  const idPhotoRef = useRef<HTMLInputElement>(null);
  const farmerPhotoRef = useRef<HTMLInputElement>(null);
  const farmPhotosRef = useRef<HTMLInputElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      fullName: user?.name || '',
      location: '',
      farmingSince: '',
      landSize: '',
      mainCrops: '',
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof typeof previews) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
  
    if (fieldName === 'farmPhotos') {
        const fileReaders = Array.from(files).map(file => {
            return new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
        });
        Promise.all(fileReaders).then(newPreviews => {
            setPreviews(prev => ({ ...prev, farmPhotos: [...prev.farmPhotos, ...newPreviews] }));
            const existingFiles = form.getValues('farmPhotos') || [];
            form.setValue('farmPhotos', [...existingFiles, ...Array.from(files)]);
        });

    } else {
        const file = files[0];
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreviews(prev => ({ ...prev, [fieldName]: reader.result as string }));
            form.setValue(fieldName as any, file);
        };
        reader.readAsDataURL(file);
    }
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
        // 1. Upload files to Firebase Storage
        const idPhotoUrl = await uploadFile(values.idPhoto, `verifications/${user.id}/idPhoto.jpg`);
        const farmerPhotoUrl = await uploadFile(values.farmerPhoto, `verifications/${user.id}/farmerPhoto.jpg`);
        
        const farmPhotoUrls = await Promise.all(
            values.farmPhotos.map((file: File, index: number) => 
                uploadFile(file, `verifications/${user.id}/farmPhoto_${index}.jpg`)
            )
        );

        // 2. Save verification data to Firestore
        await addDoc(collection(db, 'verifications'), {
            userId: user.id,
            farmerName: values.fullName,
            submissionDate: serverTimestamp(),
            status: 'Pending',
            details: {
                fullName: values.fullName,
                location: values.location,
                farmingSince: values.farmingSince,
                landSize: values.landSize,
                mainCrops: values.mainCrops,
                idPhotoUrl,
                farmerPhotoUrl,
                farmPhotoUrls,
            }
        });

        // 3. Update user status
        await updateUserStatus(user.id, 'Pending');
    
        toast({
            title: 'Submission Successful!',
            description: 'Your verification details have been submitted for review.',
        });
        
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
    multiple=false,
  }: {title: string, description: string, preview: string | string[] | null, inputRef: React.RefObject<HTMLInputElement>, fieldName: keyof typeof previews, multiple?:boolean}) => (
    <div className="space-y-2">
        <Label>{title}</Label>
         <div
            className="relative aspect-video w-full border-2 border-dashed border-muted-foreground/50 rounded-lg flex items-center justify-center cursor-pointer hover:bg-accent/10 transition-colors p-2"
            onClick={() => inputRef.current?.click()}
        >
        {preview && (!Array.isArray(preview) || preview.length > 0) ? (
            Array.isArray(preview) ? (
                <div className="flex flex-wrap gap-2">
                    {preview.map((p, i) => (
                         <Image key={i} src={p} alt={`${title} preview ${i}`} width={100} height={75} objectFit="cover" className="rounded-md"/>
                    ))}
                </div>
            ) : (
                 <Image src={preview} alt={`${title} preview`} layout="fill" objectFit="contain" className="rounded-lg"/>
            )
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
            multiple={multiple}
        />
        <FormMessage>{form.formState.errors[fieldName as keyof z.infer<typeof verificationSchema>]?.message as string}</FormMessage>
    </div>
  )


  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold tracking-tight">Farmer Verification</h1>
        <p className="text-muted-foreground">
          Submit your details to get verified and unlock all KrishiSetu features.
        </p>
      </div>

      <Card>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <CardHeader>
                <CardTitle>Step 1: Personal & Farm Details</CardTitle>
            </CardHeader>
            <CardContent className="grid md:grid-cols-2 gap-x-8 gap-y-6">
                 <FormField control={form.control} name="fullName" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl><Input placeholder="As per your government ID" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Full Address</FormLabel>
                        <FormControl><Input placeholder="Village, District, State" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField control={form.control} name="farmingSince" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Farming Since (Year)</FormLabel>
                        <FormControl><Input placeholder="e.g., 1995" type="number" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField control={form.control} name="landSize" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Total Land Size</FormLabel>
                        <FormControl><Input placeholder="e.g., 5 Acres" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
                 <FormField control={form.control} name="mainCrops" render={({ field }) => (
                    <FormItem className="md:col-span-2">
                        <FormLabel>Main Crops Grown</FormLabel>
                        <FormControl><Textarea placeholder="e.g., Wheat, Rice, Cotton (comma-separated)" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}/>
            </CardContent>

            <CardHeader>
                <CardTitle>Step 2: Document Upload</CardTitle>
                <CardDescription>Please provide clear photos.</CardDescription>
            </CardHeader>
             <CardContent className="grid md:grid-cols-2 gap-8">
                <FileUploadBox 
                    title="Your Photo"
                    description="Click to upload a clear selfie"
                    preview={previews.farmerPhoto}
                    inputRef={farmerPhotoRef}
                    fieldName="farmerPhoto"
                />
                <FileUploadBox 
                    title="Government ID"
                    description="e.g., Aadhaar Card, Voter ID"
                    preview={previews.idPhoto}
                    inputRef={idPhotoRef}
                    fieldName="idPhoto"
                />
                <div className="md:col-span-2">
                     <FileUploadBox 
                        title="Farm Photos"
                        description="Upload at least one picture of your farm"
                        preview={previews.farmPhotos}
                        inputRef={farmPhotosRef}
                        fieldName="farmPhotos"
                        multiple={true}
                    />
                </div>
            </CardContent>

             <CardContent>
                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                    Submit for Verification
                </Button>
             </CardContent>
          </form>
        </Form>
      </Card>
    </div>
  );
}
