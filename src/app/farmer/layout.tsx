'use client';

import {
  LayoutDashboard,
  User,
  Leaf,
  Tractor,
  MessageSquare,
  PackageCheck
} from 'lucide-react';

import { RouteGuard } from '@/components/route-guard';
import { MainNav, NavItem } from '@/components/main-nav';
import { Logo } from '@/components/logo';
import { UserNav } from '@/components/user-nav';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { PanelLeft } from 'lucide-react';
import Link from 'next/link';

const navItems: NavItem[] = [
  { href: '/farmer/dashboard', title: 'Dashboard', icon: LayoutDashboard },
  { href: '/farmer/profile', title: 'My Profile', icon: User },
  { href: '/farmer/crop-doctor', title: 'Crop Doctor', icon: Leaf },
  { href: '/farmer/produce', title: 'My Produce', icon: Tractor },
  { href: '/farmer/requests', title: 'Incoming Requests', icon: PackageCheck },
  { href: '/farmer/community', title: 'Community', icon: MessageSquare },
];

export default function FarmerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RouteGuard allowedRoles={['farmer']}>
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
            {children}
          </main>
        </div>
      </div>
    </RouteGuard>
  );
}

    