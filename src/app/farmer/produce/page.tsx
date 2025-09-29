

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
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const produceSchema = z.object({
  cropName: z.string().min(1, 'Please select a crop.'),
  quantity: z.coerce.number().min(1, 'Number of units must be at least 1.'),
  unitPrice: z.coerce.number().min(1, 'Price must be greater than 0.'),
  unitSize: z.string().min(1, 'Please select a unit size.'),
  location: z.string().min(2, 'Location is required'),
  expiryDate: z.string().optional(),
});

const availableCrops = [
  { name: 'Tomatoes', imageId: 'produce-1' },
  { name: 'Corn', imageId: 'produce-2' },
  { name: 'Wheat', imageId: 'produce-3' },
  { name: 'Onions', imageId: 'produce-1' },
  { name: 'Sugarcane', imageId: 'produce-2' },
];

const availableUnitSizes = [
  { value: "5", label: "5 kg Bag" },
  { value: "10", label: "10 kg Bag" },
  { value: "25", label: "25 kg Bag" },
  { value: "50", label: "50 kg Quintal" },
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
      quantity: 0,
      unitPrice: 0,
      unitSize: '',
      location: '',
      expiryDate: '',
    },
  });

  async function onSubmit(values: z.infer<typeof produceSchema>) {
    if (!user) return;

    const selectedCrop = availableCrops.find(c => c.name === values.cropName);
    const photo = PlaceHolderImages.find(p => p.id === selectedCrop?.imageId);
    const selectedUnit = availableUnitSizes.find(u => u.value === values.unitSize);


    const produceData = {
        cropName: values.cropName,
        quantity: values.quantity,
        unitPrice: values.unitPrice,
        unitSize: parseInt(values.unitSize),
        unitDescription: selectedUnit?.label || `${values.unitSize}kg`,
        location: values.location,
        expiryDate: values.expiryDate,
        photoURL: photo?.imageUrl || 'https://picsum.photos/seed/placeholder/400/300',
        status: 'available' as const,
    };
    
    if (editingId) {
      await updateProduce(editingId, produceData, user.id);
      toast({ title: 'Listing Updated', description: `${values.cropName} has been updated.` });
      setEditingId(null);
    } else {
      await addProduce(produceData, user);
      toast({ title: 'Listing Added', description: `${values.cropName} has been added.` });
    }
    
    form.reset({
      cropName: '',
      quantity: 0,
      unitPrice: 0,
      unitSize: '',
      location: '',
      expiryDate: '',
    });
  }

  const handleEdit = (listing: Produce) => {
    setEditingId(listing.id);
    form.reset({
        cropName: listing.cropName,
        quantity: listing.quantity,
        unitPrice: listing.unitPrice,
        unitSize: String(listing.unitSize),
        location: listing.location,
        expiryDate: listing.expiryDate || '',
    });
  };
  
  const handleCancelEdit = () => {
    setEditingId(null);
    form.reset({
      cropName: '',
      quantity: 0,
      unitPrice: 0,
      unitSize: '',
      location: '',
      expiryDate: '',
    });
  }

  const handleDelete = async (id: string) => {
    await deleteProduce(id);
    toast({ variant: 'destructive', title: 'Listing Removed', description: 'The produce listing has been removed.' });
  }

  const farmerListings = produceListings.filter(p => p.farmerId === user?.digitalId);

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
                  <div className="grid grid-cols-2 gap-4">
                     <FormField
                        control={form.control}
                        name="unitSize"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Unit Size</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="e.g., 5 kg" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {availableUnitSizes.map(size => (
                                  <SelectItem key={size.value} value={size.value}>{size.label}</SelectItem>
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
                            <FormLabel>Number of Units</FormLabel>
                            <FormControl>
                              <Input type="number" placeholder="e.g., 10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                  </div>
                  <FormField
                    control={form.control}
                    name="unitPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price (per Unit)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="e.g., 250" {...field} />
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
                          <Input placeholder="e.g., Punjab" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                   <FormField
                    control={form.control}
                    name="expiryDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Expiry Date (Optional)</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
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
                    <TableHead>Units Available</TableHead>
                    <TableHead>Price per Unit</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {farmerListings.length > 0 ? (
                    farmerListings.map(listing => (
                      <TableRow key={listing.id}>
                        <TableCell className="font-medium flex items-center gap-2">
                           <Image src={listing.photoURL} alt={listing.cropName} width={40} height={40} className="rounded-md" />
                           <div>{listing.cropName}</div>
                        </TableCell>
                        <TableCell>{listing.quantity}</TableCell>
                        <TableCell>Rs. {listing.unitPrice} / {listing.unitSize}kg</TableCell>
                        <TableCell>
                           <Badge variant={
                             listing.status === 'available' ? 'outline' : 
                             listing.status === 'sold' ? 'destructive' : 'secondary'
                           } className="capitalize">{listing.status}</Badge>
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
