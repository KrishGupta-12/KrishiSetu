'use client';

import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useProduce } from '@/hooks/use-produce';
import { MessageCircle } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';


export default function BuyerDashboard() {
  const { produceListings } = useProduce();
  const { user } = useAuth();
  
  const handleContact = (farmerName: string) => {
    window.location.href = `mailto:demo-farmer@example.com?subject=Inquiry about your produce from KrishiMitra&body=Hello ${farmerName}, I'm interested in your listing.`;
  };

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-6">Marketplace</h1>
      {produceListings.length === 0 ? (
         <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm mt-8 py-24">
            <div className="flex flex-col items-center gap-1 text-center">
              <h3 className="text-2xl font-bold tracking-tight">
                No produce available
              </h3>
              <p className="text-sm text-muted-foreground">
                Check back later to see new listings from farmers.
              </p>
            </div>
          </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {produceListings.map((produce) => (
          <Card key={produce.id} className="flex flex-col">
            <CardHeader className="p-0">
              <div className="relative w-full h-48">
                <Image
                  src={produce.photoUrl}
                  alt={produce.cropName}
                  layout="fill"
                  objectFit="cover"
                  className="rounded-t-lg"
                  data-ai-hint={produce.photoHint}
                />
              </div>
            </CardHeader>
            <CardContent className="p-4 flex-grow">
              <CardTitle className="text-xl mb-1">{produce.cropName}</CardTitle>
              <CardDescription>Listed by {produce.farmerName}</CardDescription>
              <div className="mt-4 flex justify-between items-center">
                <p className="text-lg font-semibold text-primary">{produce.price}</p>
                <p className="text-sm text-muted-foreground">{produce.quantity}</p>
              </div>
            </CardContent>
            <CardFooter className="p-4 pt-0">
              <Button onClick={() => handleContact(produce.farmerName)} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                <MessageCircle className="mr-2 h-4 w-4" /> Contact Farmer
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      )}
    </div>
  );
}
