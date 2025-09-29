
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { BellRing, Loader2 } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const alertSchema = z.object({
  message: z.string().min(10, 'Alert message must be at least 10 characters.'),
});

export default function PushAlertsPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof alertSchema>>({
    resolver: zodResolver(alertSchema),
    defaultValues: {
      message: '',
    },
  });

  async function onSubmit(values: z.infer<typeof alertSchema>) {
    setIsLoading(true);
    try {
      await addDoc(collection(db, 'alerts'), {
        message: values.message,
        createdAt: serverTimestamp(),
      });

      toast({
        title: 'Alert Sent',
        description: 'The notification has been pushed to all users.',
      });
      form.reset();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Failed to send alert',
        description: 'There was a problem saving the alert to the database.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Push Alerts</CardTitle>
        <CardDescription>
          Send important notifications to all platform users (farmers and buyers).
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alert Message</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Warning: Heavy rainfall expected in the northern region tomorrow. Please take necessary precautions for your crops."
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="mr-2 h-4 w-4" />}
              Send Alert to All Users
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
