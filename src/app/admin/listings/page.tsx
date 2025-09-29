'use client';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Produce } from '@/hooks/use-produce';
import { MoreHorizontal, Trash2, Leaf } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, doc, deleteDoc } from 'firebase/firestore';

export default function AdminListingsPage() {
  const [produceListings, setProduceListings] = useState<Produce[]>([]);
  const { toast } = useToast();
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Produce | null>(null);
  const [removalReason, setRemovalReason] = useState('');

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'produce'), (snapshot) => {
        const listingsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Produce));
        setProduceListings(listingsData);
    });
    return () => unsubscribe();
  }, []);

  const handleOpenRemoveDialog = (listing: Produce) => {
    setSelectedListing(listing);
    setIsRemoveDialogOpen(true);
    setRemovalReason('');
  };

  const handleRemoveListing = async () => {
    if (!selectedListing || !removalReason) {
        toast({
            variant: 'destructive',
            title: 'Reason required',
            description: 'Please provide a reason for removing the listing.'
        });
        return;
    }
    
    await deleteDoc(doc(db, 'produce', selectedListing.id));

    toast({
      title: 'Listing Removed',
      description: `The produce listing for "${selectedListing.cropName}" has been removed.`,
    });
    setIsRemoveDialogOpen(false);
    setSelectedListing(null);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Produce Listings</CardTitle>
          <CardDescription>
            Monitor and manage all produce listed in the marketplace.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Crop</TableHead>
                <TableHead>Farmer</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Attributes</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {produceListings.map((listing) => (
                <TableRow key={listing.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <Image src={listing.photoUrl} alt={listing.cropName} width={40} height={40} className="rounded-md" data-ai-hint={listing.photoHint} />
                    {listing.cropName}
                  </TableCell>
                  <TableCell>{listing.farmerName}</TableCell>
                  <TableCell>{listing.quantity}</TableCell>
                  <TableCell>{listing.price}</TableCell>
                  <TableCell>
                    <Badge variant={listing.status === 'Available' ? 'outline' : listing.status === 'Sold' ? 'destructive' : 'secondary'} className={listing.status === 'Available' ? 'bg-green-100 text-green-800 border-green-200' : ''}>
                      {listing.status}
                    </Badge>
                  </TableCell>
                   <TableCell>
                    {listing.isOrganic && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">
                        <Leaf className="mr-1 h-3 w-3" /> Organic
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onSelect={() => handleOpenRemoveDialog(listing)} className="text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Remove Listing
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={isRemoveDialogOpen} onOpenChange={setIsRemoveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Produce Listing</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to remove the listing for "{selectedListing?.cropName}" by {selectedListing?.farmerName}. Please provide a reason.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4 space-y-2">
            <Label htmlFor="removal-reason">Reason for Removal</Label>
            <Textarea
              id="removal-reason"
              placeholder="e.g., Inappropriate content, pricing violation, etc."
              value={removalReason}
              onChange={(e) => setRemovalReason(e.target.value)}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRemoveListing} disabled={!removalReason} variant="destructive">
              Confirm Removal
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
