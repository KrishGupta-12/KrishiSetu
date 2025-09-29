'use client';

import { LoginForm } from '@/components/login-form';
import { Logo } from '@/components/logo';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo className="h-12 w-auto" />
        </div>
        <h1 className="text-2xl font-bold text-center mb-1">Welcome to KrishiMitra</h1>
        <p className="text-muted-foreground text-center mb-6">AI-Powered Platform for Smarter Farming</p>
        <LoginForm />
      </div>
    </div>
  );
}
