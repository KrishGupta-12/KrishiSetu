'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import Image from 'next/image';
import { useProduce } from '@/hooks/use-produce';
import { useAuth } from '@/hooks/use-auth';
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

const produceSchema = z.object({
  cropName: z.string().min(1, 'Please select a crop.'),
  quantity: z.string().min(1, 'Quantity is required.'),
  price: z.string().min(1, 'Price is required.'),
});

const availableCrops = [
  { name: 'Tomatoes', imageId: 'produce-1' },
  { name: 'Corn', imageId: 'produce-2' },
  { name: 'Wheat', imageId: 'produce-3' },
];

export default function ProducePage() {
  const { user } = useAuth();
  const { produceListings, addProduce } = useProduce();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof produceSchema>>({
    resolver: zodResolver(produceSchema),
    defaultValues: {
      cropName: '',
      quantity: '',
      price: '',
    },
  });

  function onSubmit(values: z.infer<typeof produceSchema>) {
    if (!user) return;

    const selectedCrop = availableCrops.find(c => c.name === values.cropName);
    const photo = PlaceHolderImages.find(p => p.id === selectedCrop?.imageId);

    addProduce({
      farmerId: user.id,
      farmerName: user.name || 'Demo Farmer',
      cropName: values.cropName,
      quantity: values.quantity,
      price: values.price,
      photoUrl: photo?.imageUrl || '',
      photoHint: photo?.imageHint || '',
    });

    toast({
      title: 'Listing Added',
      description: `${values.cropName} has been added to the marketplace.`,
    });
    form.reset();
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
              <CardTitle>Add New Listing</CardTitle>
              <CardDescription>
                Fill in the details to list your produce.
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
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">Add Listing</Button>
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
                    <TableHead className="text-right">Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {farmerListings.length > 0 ? (
                    farmerListings.map(listing => (
                      <TableRow key={listing.id}>
                        <TableCell className="font-medium flex items-center gap-2">
                           <Image src={listing.photoUrl} alt={listing.cropName} width={40} height={40} className="rounded-md" data-ai-hint={listing.photoHint} />
                          {listing.cropName}
                        </TableCell>
                        <TableCell>{listing.quantity}</TableCell>
                        <TableCell className="text-right">{listing.price}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="h-24 text-center">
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
