'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth, User } from '@/hooks/use-auth';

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
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

export function LoginForm() {
  const router = useRouter();
  const auth = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    try {
      await auth.login(values.email, values.password);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error.message || 'An unexpected error occurred.',
      });
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (auth.user) {
      const role = (auth.user as User).role;
      const url = `/${role}/dashboard`;
      router.replace(url);
    }
  }, [auth.user, router]);

  const fillDemoCredentials = (role: 'farmer' | 'buyer' | 'admin' | 'tech' | 'ai' | 'operations' | 'krish') => {
    const credentials = {
      farmer: { email: 'farmer@krishisetu.com', password: 'Krishi@farmer' },
      buyer: { email: 'buyer@krishisetu.com', password: 'Krishi@buyer' },
      admin: { email: 'admi@krishisetu.com', password: 'admin123' },
      tech: { email: 'tech@krishisetu.com', password: 'tech123' },
      ai: { email: 'ai@krishisetu.com', password: 'ai123' },
      operations: { email: 'operations@krishisetu.com', password: 'operations123' },
      krish: { email: 'krish@krishsetu.com', password: 'krish123' },
    };
    form.setValue('email', credentials[role].email);
    form.setValue('password', credentials[role].password);
  };

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="name@example.com" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Password</FormLabel>
                <FormControl>
                  <Input type="password" placeholder="••••••••" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Sign In
          </Button>
        </form>
      </Form>
      <div className="mt-4 text-center text-sm">
        <p className="text-muted-foreground mb-2">Or use a demo account:</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <Button variant="outline" size="sm" onClick={() => fillDemoCredentials('farmer')}>Farmer</Button>
          <Button variant="outline" size="sm" onClick={() => fillDemoCredentials('buyer')}>Buyer</Button>
          <Button variant="outline" size="sm" onClick={() => fillDemoCredentials('krish')}>CEO</Button>
          <Button variant="outline" size="sm" onClick={() => fillDemoCredentials('tech')}>Tech</Button>
          <Button variant="outline" size="sm" onClick={() => fillDemoCredentials('ai')}>AI</Button>
          <Button variant="outline" size="sm" onClick={() => fillDemoCredentials('operations')}>Ops</Button>
          <Button variant="outline" size="sm" onClick={() => fillDemoCredentials('admin')}>Admin</Button>
        </div>
      </div>
    </>
  );
}
