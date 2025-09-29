
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import * as z from 'zod';
import { useState } from 'react';
import { useAuth, User, Address } from '@/hooks/use-auth';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { PlusCircle, Trash2, Edit } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const addressSchema = z.object({
  recipientName: z.string().min(2, 'Recipient name is required.'),
  contactPhone: z.string().min(10, 'A valid phone number is required.'),
  address: z.string().min(10, 'A full address is required.'),
});

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  buyerType: z.enum(['individual', 'institutional']),
  primaryAddress: addressSchema,
  additionalAddresses: z.array(addressSchema).max(5, 'You can add up to 5 additional addresses.'),
});

export default function BuyerProfilePage() {
  const { user, updateUserProfile } = useAuth() as { user: User, updateUserProfile: (data: Partial<User>) => void };
  const { toast } = useToast();
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null);

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      buyerType: user?.buyerType || 'individual',
      primaryAddress: user?.primaryAddress || { recipientName: '', contactPhone: '', address: '' },
      additionalAddresses: user?.additionalAddresses || [],
    },
  });

  const { fields, append, remove, update } = useFieldArray({
    control: form.control,
    name: 'additionalAddresses',
  });

  const addressForm = useForm<Address>({
    resolver: zodResolver(addressSchema),
  });

  function onProfileSubmit(values: z.infer<typeof profileSchema>) {
    updateUserProfile({
        name: values.name,
        buyerType: values.buyerType,
        primaryAddress: values.primaryAddress,
        additionalAddresses: values.additionalAddresses,
    });
    toast({
      title: 'Profile Updated',
      description: 'Your information has been saved successfully.',
    });
  }

  function handleOpenAddressDialog(index?: number) {
    if (typeof index === 'number') {
        const address = form.getValues('additionalAddresses')[index];
        addressForm.reset(address);
        setEditingAddressIndex(index);
    } else {
        addressForm.reset({ recipientName: '', contactPhone: '', address: '' });
        setEditingAddressIndex(null);
    }
    setIsAddressDialogOpen(true);
  }

  function handleSaveAddress(values: Address) {
      if (editingAddressIndex !== null) {
          update(editingAddressIndex, values);
      } else {
          append(values);
      }
      setIsAddressDialogOpen(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">
          Manage your personal information and saved addresses.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onProfileSubmit)} className="space-y-8">
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                      name="buyerType"
                      render={({ field }) => (
                          <FormItem>
                              <FormLabel>Buyer Type</FormLabel>
                                <select {...field} className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                                  <option value="individual">Individual</option>
                                  <option value="institutional">Institutional</option>
                              </select>
                              <FormMessage />
                          </FormItem>
                      )}
                  />
                </CardContent>

                <CardHeader className="pt-0">
                  <CardTitle>Manage Addresses</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 border rounded-md">
                        <h3 className="font-semibold mb-2">Primary Address</h3>
                        <div className="space-y-4">
                            <FormField control={form.control} name="primaryAddress.recipientName" render={({ field }) => (
                                <FormItem><FormLabel>Recipient Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="primaryAddress.contactPhone" render={({ field }) => (
                                <FormItem><FormLabel>Contact Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                            <FormField control={form.control} name="primaryAddress.address" render={({ field }) => (
                                <FormItem><FormLabel>Full Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}/>
                        </div>
                    </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="text-lg font-medium">Additional Addresses</h3>
                        <Button type="button" variant="outline" size="sm" onClick={() => handleOpenAddressDialog()} disabled={fields.length >= 5}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Add New
                        </Button>
                    </div>
                     <div className="space-y-4">
                        {fields.map((field, index) => (
                           <div key={field.id} className="flex items-center justify-between p-3 border rounded-md bg-secondary/30">
                             <div>
                                <p className="font-semibold">{field.recipientName}</p>
                                <p className="text-sm text-muted-foreground">{field.address}</p>
                                <p className="text-sm text-muted-foreground">{field.contactPhone}</p>
                             </div>
                             <div className="flex gap-2">
                                <Button type="button" size="icon" variant="ghost" onClick={() => handleOpenAddressDialog(index)}><Edit className="h-4 w-4"/></Button>
                                <Button type="button" size="icon" variant="ghost" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                             </div>
                           </div>
                        ))}
                        {fields.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No additional addresses saved.</p>}
                    </div>
                  </div>
                </CardContent>

                <CardFooter>
                  <Button type="submit">Save Profile Changes</Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Your Digital ID</CardTitle>
            </CardHeader>
            <CardContent>
              <Label>Unique Buyer ID</Label>
              <Badge variant="secondary" className="text-base font-mono">{user?.digitalId}</Badge>
              <p className="text-xs text-muted-foreground mt-2">
                Use this ID for any support inquiries with KrishiSetu.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

       <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{editingAddressIndex !== null ? 'Edit Address' : 'Add New Address'}</DialogTitle>
                    <DialogDescription>
                        Fill in the details for the delivery location.
                    </DialogDescription>
                </DialogHeader>
                <Form {...addressForm}>
                    <form onSubmit={addressForm.handleSubmit(handleSaveAddress)} className="space-y-4 py-4">
                        <FormField control={addressForm.control} name="recipientName" render={({ field }) => (
                            <FormItem><FormLabel>Recipient Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={addressForm.control} name="contactPhone" render={({ field }) => (
                            <FormItem><FormLabel>Contact Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <FormField control={addressForm.control} name="address" render={({ field }) => (
                            <FormItem><FormLabel>Full Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )}/>
                        <DialogFooter>
                            <Button type="submit">Save Address</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    </div>
  );
}
