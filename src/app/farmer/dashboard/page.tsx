'use client';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Leaf, Tractor, UserCircle, MessageSquare } from 'lucide-react';

export default function FarmerDashboard() {
  const { user } = useAuth();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {user?.name || 'Farmer'}!
        </h1>
        <p className="text-muted-foreground">Here's your farm's dashboard.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="bg-accent/20 text-accent p-3 rounded-full">
                <Leaf className="h-6 w-6" />
              </div>
              <CardTitle>AI Crop Doctor</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <CardDescription>
              Upload a photo of your crop to get instant AI-powered advice on
              diseases, pests, and nutrient deficiencies.
            </CardDescription>
          </CardContent>
          <CardContent>
            <Link href="/farmer/crop-doctor">
              <Button className="w-full">
                Get Advisory <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="bg-primary/20 text-primary p-3 rounded-full">
                <Tractor className="h-6 w-6" />
              </div>
              <CardTitle>Manage Produce</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <CardDescription>
              Add, view, and manage your produce listings for the marketplace.
              Connect directly with buyers.
            </CardDescription>
          </CardContent>
          <CardContent>
             <Link href="/farmer/produce">
              <Button className="w-full">
                My Produce <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
        
        <Card className="flex flex-col">
          <CardHeader>
             <div className="flex items-center gap-4">
              <div className="bg-secondary-foreground/10 text-secondary-foreground p-3 rounded-full">
                <UserCircle className="h-6 w-6" />
              </div>
              <CardTitle>Your Profile</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <CardDescription>
              Keep your profile updated with your location and crop details to
              get personalized alerts and advisories.
            </CardDescription>
          </CardContent>
          <CardContent>
            <Link href="/farmer/profile">
              <Button className="w-full">
                Update Profile <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader>
             <div className="flex items-center gap-4">
              <div className="bg-blue-500/20 text-blue-600 p-3 rounded-full">
                <MessageSquare className="h-6 w-6" />
              </div>
              <CardTitle>Community Forum</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex-grow">
            <CardDescription>
              Connect with other farmers, ask questions, and share your experiences and knowledge with the community.
            </CardDescription>
          </CardContent>
          <CardContent>
            <Link href="/farmer/community">
              <Button className="w-full">
                Join Discussion <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
