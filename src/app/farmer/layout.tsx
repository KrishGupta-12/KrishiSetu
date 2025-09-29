
'use client';
import { useAuth, User } from '@/hooks/use-auth';
import {
  LayoutDashboard,
  User as UserIcon,
  Leaf,
  Tractor,
  MessageSquare,
  PackageCheck,
  UserCheck,
  ShieldCheck,
  AlertTriangle,
  MailWarning,
  XCircle,
  Bot,
  MessageSquareWarning,
} from 'lucide-react';
import { RouteGuard } from '@/components/route-guard';
import { MainNav, NavItem } from '@/components/main-nav';
import { Logo } from '@/components/logo';
import { UserNav } from '@/components/user-nav';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PanelLeft } from 'lucide-react';
import Link from 'next/link';
import { VerificationForm } from '@/app/farmer/verification/verification-form';
import { useState } from 'react';

const navItems: NavItem[] = [
  { href: '/farmer/dashboard', title: 'Dashboard', icon: LayoutDashboard },
  { href: '/farmer/profile', title: 'My Profile', icon: UserIcon },
  { href: '/farmer/verification', title: 'Verification', icon: UserCheck },
  { href: '/farmer/crop-doctor', title: 'Crop Doctor', icon: Leaf },
  { href: '/farmer/produce', title: 'My Produce', icon: Tractor },
  { href: '/farmer/requests', title: 'Incoming Orders', icon: PackageCheck },
  { href: '/farmer/disputes', title: 'Disputes', icon: MessageSquareWarning },
  { href: '/farmer/community', title: 'Community', icon: MessageSquare },
];

export default function FarmerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth() as { user: User };
  const [isVerificationOpen, setIsVerificationOpen] = useState(false);
  
  const isVerified = user?.status === 'Verified';
  const isPending = user?.status === 'Pending';
  const isRejected = user?.status === 'Rejected';
  const isOnHold = user?.status === 'On Hold';
  const needsAttention = !isVerified;

  const UnverifiedCover = () => {
    let title = "Verification Required";
    let description = "Your profile is pending verification. Please complete the verification process to access all features of KrishiSetu.";
    let buttonText = "Start Verification";
    let icon = <AlertTriangle className="h-8 w-8 text-yellow-600" />;
    
    if (isPending) {
        title = "Verification Pending Review";
        description = "Your submission has been received and is currently being reviewed by our team. You'll be notified once the process is complete.";
        buttonText = "View Submission";
    } else if (isRejected) {
        title = "Verification Rejected";
        description = `Your previous verification submission was rejected. Reason: ${user?.reason || "No reason provided."} Please review the feedback and resubmit.`;
        buttonText = "Resubmit Verification";
        icon = <XCircle className="h-8 w-8 text-red-600" />;
    } else if (isOnHold) {
        title = "Verification On Hold";
        description = `Your application needs attention. The admin has requested changes. Reason: ${user?.reason || "Please check your submission."}`;
        buttonText = "Update Submission";
        icon = <MailWarning className="h-8 w-8 text-blue-600" />;
    }

    return (
      <div className="flex flex-1 items-center justify-center">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
             <div className="mx-auto bg-muted p-3 rounded-full w-fit">
              {icon}
             </div>
            <CardTitle className="mt-4">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>
            { isPending ? (
              <p className="text-sm text-muted-foreground">Thank you for your patience.</p>
            ) : (
             <DialogTrigger asChild>
                <Button>
                  <ShieldCheck className="mr-2 h-4 w-4" /> 
                  {buttonText}
                </Button>
              </DialogTrigger>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  const ChatbotWidget = () => (
    <div className="fixed bottom-6 right-6 z-50">
        <Button size="icon" className="rounded-full h-14 w-14 bg-primary hover:bg-primary/90 shadow-lg">
            <Bot className="h-7 w-7" />
            <span className="sr-only">Open Chatbot</span>
        </Button>
    </div>
  )

  return (
    <RouteGuard allowedRoles={['farmer']}>
     <Dialog open={isVerificationOpen} onOpenChange={setIsVerificationOpen}>
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <div className="hidden border-r bg-card md:block">
          <div className="flex h-full max-h-screen flex-col gap-2">
            <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
              <Logo className="h-8" />
            </div>
            <div className="flex-1 py-2">
              <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                <MainNav navItems={navItems} />
              </nav>
            </div>
          </div>
        </div>
        <div className="flex flex-col">
          <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
             <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 md:hidden"
                >
                  <PanelLeft className="h-5 w-5" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col">
                <nav className="grid gap-2 text-lg font-medium">
                  <Link
                    href="#"
                    className="flex items-center gap-2 text-lg font-semibold mb-4"
                  >
                    <Logo className="h-8" />
                  </Link>
                  <MainNav navItems={navItems} />
                </nav>
              </SheetContent>
            </Sheet>
            <div className="w-full flex-1">
              {/* Optional header content */}
            </div>
            <UserNav />
          </header>
          <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background">
             {needsAttention ? <UnverifiedCover /> : children}
          </main>
          {!needsAttention && <ChatbotWidget />}
        </div>
      </div>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
            <DialogTitle>Farmer Verification</DialogTitle>
            <DialogDescription>
                Submit your details to get verified and unlock all KrishiSetu features.
            </DialogDescription>
        </DialogHeader>
        <VerificationForm onSuccess={() => setIsVerificationOpen(false)} />
      </DialogContent>
      </Dialog>
    </RouteGuard>
  );
}
