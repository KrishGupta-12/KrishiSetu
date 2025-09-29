'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState, useMemo } from 'react';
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
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Star, ShieldCheck, CheckCircle, Info } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  location: z.string().min(2, 'Location is required.'),
  landSize: z.string().min(1, 'Land size is required.'),
  mainCrops: z.string().min(2, 'Please list your main crops.'),
});

// Sample data for Trust Score breakdown
const trustScoreComponents = {
  verification: { score: 20, max: 20, label: "Profile Verification" },
  cropHistory: { score: 10, max: 15, label: "Crop History" },
  reliability: { score: 18, max: 20, label: "Transaction Reliability" },
  ratings: { score: 12, max: 15, label: "Buyer Ratings" },
  financial: { score: 15, max: 15, label: "Financial Behavior" },
  timeliness: { score: 13, max: 15, label: "Timeliness & Accuracy" },
}

export default function ProfilePage() {
  const { user } = useAuth() as { user: User };
  const { toast } = useToast();
  
  const totalTrustScore = useMemo(() => 
    Object.values(trustScoreComponents).reduce((acc, item) => acc + item.score, 0),
    []
  );

  const [profileData, setProfileData] = useState({
    name: user?.name || 'Ramesh Kumar',
    location: 'Pune, Maharashtra',
    mainCrops: 'Sugarcane, Onions',
    digitalId: 'KRS-89P123',
    landSize: '5 Acres',
    trustScore: totalTrustScore,
    status: user?.status || 'Verified',
  });

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profileData.name,
      location: profileData.location,
      mainCrops: profileData.mainCrops,
      landSize: profileData.landSize,
    },
  });

  function onSubmit(values: z.infer<typeof profileSchema>) {
    setProfileData(prev => ({...prev, ...values}));
    toast({
      title: 'Profile Updated',
      description: 'Your information has been saved successfully.',
    });
  }

  const getTrustScoreColor = (score: number) => {
    if (score <= 40) return 'bg-red-500';
    if (score <= 70) return 'bg-yellow-500';
    return 'bg-green-500';
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">
          Manage your personal and farm information.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                <CardTitle>Personal & Farm Information</CardTitle>
                <CardDescription>Update your name, location, and crop details.</CardDescription>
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
                    <CardTitle className="text-xl">Farm Information</CardTitle>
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
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Digital Identity</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <Label>Digital Farmer ID</Label>
                        <p className="text-sm font-semibold text-primary">{profileData.digitalId}</p>
                    </div>
                     <div>
                        <Label>Verification Status</Label>
                        <Badge variant={profileData.status === 'Verified' ? 'outline' : 'destructive'} className={profileData.status === 'Verified' ? 'border-green-600 text-green-700' : ''}>
                           <ShieldCheck className="mr-2 h-4 w-4" /> {profileData.status}
                        </Badge>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                        <span>Trust Score</span>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                <p>Your trust score is calculated based on KYC, crop history, transactions, and buyer ratings.</p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center space-y-4">
                    <div className="relative h-32 w-32">
                        <svg className="absolute inset-0" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" fill="none" strokeWidth="10" className="stroke-current text-secondary" />
                            <circle cx="50" cy="50" r="45" fill="none" strokeWidth="10" 
                                className={`stroke-current ${getTrustScoreColor(profileData.trustScore).replace('bg-', 'text-')}`}
                                strokeDasharray={`${2 * Math.PI * 45 * (profileData.trustScore / 100)} ${2 * Math.PI * 45}`}
                                strokeDashoffset={`${(2 * Math.PI * 45) / 4}`}
                                transform="rotate(-90 50 50)"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-3xl font-bold">{profileData.trustScore}</span>
                        </div>
                    </div>

                    <div className="w-full space-y-3 pt-4">
                        {Object.entries(trustScoreComponents).map(([key, value]) => (
                            <div key={key}>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-muted-foreground">{value.label}</span>
                                    <span>{value.score}/{value.max}</span>
                                </div>
                                <Progress value={(value.score / value.max) * 100} className="h-2"/>
                            </div>
                        ))}
                    </div>
                     <Card className="w-full bg-accent/10 border-accent/30 mt-4">
                        <CardContent className="p-3 text-center text-sm text-accent-foreground/80">
                            <p>Complete KYC & maintain delivery reliability to increase your score.</p>
                        </CardContent>
                     </Card>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
