
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth, User } from '@/hooks/use-auth';

export default function VerificationPage() {
    const { user } = useAuth() as { user: User };
    
    return (
        <div className="flex flex-1 items-center justify-center">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle>Verification Status</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-lg">Your current verification status is: <span className="font-bold capitalize">{user?.status}</span></p>
                    {user?.status === 'On Hold' && user.reason && <p className="mt-2 text-sm text-destructive">Admin comment: {user.reason}</p>}
                    <p className="mt-4 text-muted-foreground">You can manage your verification from the main dashboard prompt.</p>
                </CardContent>
            </Card>
        </div>
    );
}
