

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Image from 'next/image';
import { useState } from 'react';
import { useProduce, Produce } from '@/hooks/use-produce';
import { useAuth, User } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';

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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Pencil, Trash2, Leaf } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';

const produceSchema = z.object({
  cropName: z.string().min(1, 'Please select a crop.'),
  quantity: z.string().min(1, 'Quantity is required.'),
  price: z.string().min(1, 'Price is required.'),
  isOrganic: z.boolean().default(false),
});

const availableCrops = [
  { name: 'Tomatoes', imageId: 'produce-1', marketPrice: 'Rs. 22/kg' },
  { name: 'Corn', imageId: 'produce-2', marketPrice: 'Rs. 8/cob' },
  { name: 'Wheat', imageId: 'produce-3', marketPrice: 'Rs. 18/kg' },
];

export default function ProducePage() {
  const { user } = useAuth() as { user: User};
  const { produceListings, addProduce, updateProduce, deleteProduce } = useProduce();
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);

  const form = useForm<z.infer<typeof produceSchema>>({
    resolver: zodResolver(produceSchema),
    defaultValues: {
      cropName: '',
      quantity: '',
      price: '',
      isOrganic: false,
    },
  });

  async function onSubmit(values: z.infer<typeof produceSchema>) {
    if (!user) return;

    const selectedCrop = availableCrops.find(c => c.name === values.cropName);
    const photo = PlaceHolderImages.find(p => p.id === selectedCrop?.imageId);

    const produceData: Omit<Produce, 'id' | 'createdAt'> = {
      farmerId: user.id,
      farmerName: user.name || 'Demo Farmer',
      cropName: values.cropName,
      quantity: values.quantity,
      price: values.price,
      isOrganic: values.isOrganic,
      photoUrl: photo?.imageUrl || '',
      photoHint: photo?.imageHint || '',
      status: 'Available',
      // Embed farmer details for efficient querying on buyer side
      farmerStatus: user.status,
      farmerTrustScore: user.trustScore,
      farmerDigitalId: user.digitalId,
    };
    
    if (editingId) {
      await updateProduce(editingId, produceData);
      toast({ title: 'Listing Updated', description: `${values.cropName} has been updated.` });
      setEditingId(null);
    } else {
      await addProduce(produceData);
      toast({ title: 'Listing Added', description: `${values.cropName} has been added.` });
    }
    
    form.reset();
  }

  const handleEdit = (listing: Produce) => {
    setEditingId(listing.id);
    form.setValue('cropName', listing.cropName);
    form.setValue('quantity', listing.quantity);
    form.setValue('price', listing.price);
    form.setValue('isOrganic', !!listing.isOrganic);
  };
  
  const handleCancelEdit = () => {
    setEditingId(null);
    form.reset();
  }

  const handleDelete = async (id: string) => {
    await deleteProduce(id);
    toast({ variant: 'destructive', title: 'Listing Removed', description: 'The produce listing has been removed.' });
  }

  const farmerListings = produceListings.filter(p => p.farmerId === user?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Produce</h1>
        <p className="text-muted-foreground">
          Manage your produce listings for the marketplace.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Listing' : 'Add New Listing'}</CardTitle>
              <CardDescription>
                {editingId ? 'Update the details of your produce.' : 'Fill in the details to list your produce.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="cropName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Crop Name</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a crop to list" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availableCrops.map(crop => (
                              <SelectItem key={crop.name} value={crop.name}>{crop.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantity</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 50 kg" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Rs. 25/kg" {...field} />
                        </FormControl>
                        <FormMessage />
                         {form.watch('cropName') && (
                            <p className="text-xs text-muted-foreground">
                                Market price: {availableCrops.find(c => c.name === form.watch('cropName'))?.marketPrice}
                            </p>
                         )}
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="isOrganic"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>
                            Mark as Organic (Certified)
                          </FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                  <div className="flex gap-2">
                    {editingId && <Button type="button" variant="outline" onClick={handleCancelEdit} className="w-full">Cancel</Button>}
                    <Button type="submit" className="w-full">{editingId ? 'Update Listing' : 'Add Listing'}</Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Your Active Listings</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Crop</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {farmerListings.length > 0 ? (
                    farmerListings.map(listing => (
                      <TableRow key={listing.id}>
                        <TableCell className="font-medium flex items-center gap-2">
                           <Image src={listing.photoUrl} alt={listing.cropName} width={40} height={40} className="rounded-md" data-ai-hint={listing.photoHint} />
                           <div>
                            {listing.cropName}
                            {listing.isOrganic && (
                                <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800 border-green-200">
                                    <Leaf className="mr-1 h-3 w-3" /> Organic
                                </Badge>
                            )}
                           </div>
                        </TableCell>
                        <TableCell>{listing.quantity}</TableCell>
                        <TableCell>{listing.price}</TableCell>
                        <TableCell>
                           <Badge variant={
                             listing.status === 'Available' ? 'outline' : 
                             listing.status === 'Sold' ? 'destructive' : 'secondary'
                           }>{listing.status}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon" variant="ghost">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onSelect={() => handleEdit(listing)}>
                                <Pencil className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={() => handleDelete(listing.id)} className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center">
                        You have no active listings.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
