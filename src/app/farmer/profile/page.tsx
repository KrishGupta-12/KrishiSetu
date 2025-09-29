
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useState, useMemo, useEffect } from 'react';
import { useAuth, User } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, Timestamp } from 'firebase/firestore';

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
import { Badge } from '@/components/ui/badge';
import { Info, ShieldCheck } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
});


interface TrustScore {
    farmerId: string;
    profileVerified: boolean;
    cropHistoryScore: number;
    transactionReliability: number;
    buyerRatingsAvg: number;
    financialBehavior: number;
    timelinessScore: number;
    trustScore: number;
    lastUpdated: Timestamp;
}


export default function ProfilePage() {
  const { user, updateUserProfile } = useAuth() as { user: User, updateUserProfile: (userId: string, data: Partial<User>) => void };
  const { toast } = useToast();
  const [trustScore, setTrustScore] = useState<TrustScore | null>(null);
  
  useEffect(() => {
    if (!user || user.role !== 'farmer' || !user.digitalId) return;

    const trustScoreRef = doc(db, 'trustScores', user.digitalId);
    const unsubscribe = onSnapshot(trustScoreRef, (doc) => {
        if (doc.exists()) {
            setTrustScore(doc.data() as TrustScore);
        } else {
            console.log(`No trust score document found for farmer: ${user.digitalId}`);
        }
    });
    
    return () => unsubscribe();
  }, [user]);
  
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
    },
  });
  
  useEffect(() => {
      if (user) {
          form.reset({ name: user.name });
      }
  }, [user, form]);

  function onSubmit(values: z.infer<typeof profileSchema>) {
    if (!user) return;
    updateUserProfile(user.id, values);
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
  
  const trustScoreComponents = useMemo(() => {
      if (!trustScore) return [];
      const buyerRatingScore = (trustScore.buyerRatingsAvg / 5) * 20;
      return [
          { score: trustScore.profileVerified ? 20 : 0, max: 20, label: "Profile Verification" },
          { score: trustScore.cropHistoryScore, max: 10, label: "Crop History" },
          { score: trustScore.transactionReliability, max: 30, label: "Transaction Reliability" },
          { score: buyerRatingScore, max: 20, label: "Buyer Ratings" },
          { score: trustScore.timelinessScore, max: 20, label: "Timeliness & Accuracy" },
      ]
  }, [trustScore]);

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
                <CardTitle>Personal Information</CardTitle>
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
                        <p className="text-sm font-semibold text-primary">{user?.digitalId}</p>
                    </div>
                     <div>
                        <Label>Verification Status</Label>
                        <Badge variant={user?.status === 'Verified' ? 'outline' : 'destructive'} className={`capitalize ${user?.status === 'Verified' ? 'border-green-600 text-green-700' : ''}`}>
                           <ShieldCheck className="mr-2 h-4 w-4" /> {user?.status}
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
                   {trustScore ? (
                       <>
                        <div className="relative h-32 w-32">
                            <svg className="absolute inset-0" viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="45" fill="none" strokeWidth="10" className="stroke-current text-secondary" />
                                <circle cx="50" cy="50" r="45" fill="none" strokeWidth="10" 
                                    className={`stroke-current ${getTrustScoreColor(trustScore.trustScore).replace('bg-', 'text-')}`}
                                    strokeDasharray={`${2 * Math.PI * 45 * (trustScore.trustScore / 100)} ${2 * Math.PI * 45}`}
                                    strokeDashoffset={`${(2 * Math.PI * 45) / 4}`}
                                    transform="rotate(-90 50 50)"
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-3xl font-bold">{Math.round(trustScore.trustScore)}</span>
                            </div>
                        </div>

                        <div className="w-full space-y-3 pt-4">
                            {trustScoreComponents.map((value) => (
                                <div key={value.label}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="text-muted-foreground">{value.label}</span>
                                        <span>{Math.round(value.score)}/{value.max}</span>
                                    </div>
                                    <Progress value={(value.score / value.max) * 100} className="h-2"/>
                                </div>
                            ))}
                        </div>
                       </>
                   ) : (
                       <p className="text-muted-foreground text-center py-8">Trust score not available yet. Complete verification to get started.</p>
                   )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
