'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Star } from 'lucide-react';
import { Label } from '@/components/ui/label';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  location: z.string().min(2, 'Location is required.'),
  landSize: z.string().min(1, 'Land size is required.'),
  mainCrops: z.string().min(2, 'Please list your main crops.'),
  digitalId: z.string().optional(),
});

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [profileData, setProfileData] = useState({
    name: user?.name || 'Ramesh Kumar',
    location: 'Pune, Maharashtra',
    mainCrops: 'Sugarcane, Onions',
    digitalId: 'KRS-89P123',
    landSize: '5 Acres',
    trustScore: 4.5,
  });

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: profileData,
  });

  function onSubmit(values: z.infer<typeof profileSchema>) {
    setProfileData(prev => ({...prev, ...values}));
    toast({
      title: 'Profile Updated',
      description: 'Your information has been saved successfully.',
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">
          Manage your personal and farm information.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Update your name and location.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Your full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Village, District, State" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Separator />
               <CardTitle>Farm Information</CardTitle>
                 <div className="space-y-2">
                    <Label>Digital Farmer ID</Label>
                    <Input disabled value={profileData.digitalId} />
                     <p className="text-sm text-muted-foreground">
                      Your unique KrishiSetu ID for all platform services.
                    </p>
                </div>
                 <div className="space-y-2">
                    <Label>Trust Score</Label>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-lg py-1 px-4">{profileData.trustScore}</Badge>
                      <Star className="h-5 w-5 text-yellow-500 fill-yellow-500"/>
                    </div>
                     <p className="text-sm text-muted-foreground">
                      Your score is based on your activity, profile completeness, and successful transactions.
                    </p>
                </div>
               <FormField
                control={form.control}
                name="landSize"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Land Size</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 5 Acres" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="mainCrops"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Main Crops Grown</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Wheat, Rice, Cotton" {...field} />
                    </FormControl>
                     <FormDescription>
                      Separate crop names with a comma.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">Update Profile</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
