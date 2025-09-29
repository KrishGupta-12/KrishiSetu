'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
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
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  primaryAddress: z.string().min(10, 'A full primary address is required.'),
  additionalAddresses: z.array(z.string()).max(5),
});

export default function BuyerProfilePage() {
  const { user, updateUserProfile } = useAuth() as { user: User, updateUserProfile: (data: Partial<User>) => void };
  const { toast } = useToast();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      primaryAddress: user?.primaryAddress || '',
      additionalAddresses: user?.additionalAddresses || [],
    },
  });

  function onSubmit(values: z.infer<typeof profileSchema>) {
    updateUserProfile({
        name: values.name,
        primaryAddress: values.primaryAddress,
        additionalAddresses: values.additionalAddresses.filter(addr => addr.trim() !== '')
    });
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
          Manage your personal information and saved addresses.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                </CardHeader>
                <CardContent>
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
                </CardContent>

                <CardHeader className="pt-0">
                  <CardTitle>Manage Addresses</CardTitle>
                  <CardDescription>
                    Set your primary address and add up to 5 additional delivery locations.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                   <FormField
                    control={form.control}
                    name="primaryAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Address</FormLabel>
                        <FormControl>
                          <Input placeholder="Your main delivery address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div>
                    <h3 className="text-lg font-medium mb-2">Additional Addresses</h3>
                    <div className="space-y-4">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <FormField
                          key={index}
                          control={form.control}
                          name={`additionalAddresses.${index}`}
                          render={({ field }) => (
                            <FormItem>
                                <FormControl>
                                    <Input placeholder={`Additional Address ${index + 1}`} {...field} onChange={e => field.onChange(e.target.value || '')} />
                                </FormControl>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </CardContent>

                <CardContent>
                  <Button type="submit">Save Changes</Button>
                </CardContent>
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
    </div>
  );
}
