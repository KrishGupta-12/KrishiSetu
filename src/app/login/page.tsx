'use client';

import { LoginForm } from '@/components/login-form';
import { Logo } from '@/components/logo';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
           <Link href="/"><Logo className="h-12 w-auto" /></Link>
        </div>
        <h1 className="text-2xl font-bold text-center mb-1">Sign In to KrishiSetu</h1>
        <p className="text-muted-foreground text-center mb-6">Enter your credentials to access your dashboard.</p>
        <LoginForm />
         <div className="mt-4 text-center text-sm">
          Don&apos;t have an account?{' '}
          <Link href="/signup" className="underline">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}
