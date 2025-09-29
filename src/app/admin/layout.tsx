

'use client';

import {
  LayoutDashboard,
  Users,
  ShoppingBasket,
  BarChart4,
  ShieldAlert,
  UserCheck,
  MessageSquareWarning,
  Star,
} from 'lucide-react';
import { RouteGuard } from '@/components/route-guard';
import { MainNav, NavItem } from '@/components/main-nav';
import { Logo } from '@/components/logo';
import { UserNav } from '@/components/user-nav';
import { Separator } from '@/components/ui/separator';
import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [pendingVerifications, setPendingVerifications] = useState(0);
  const [openDisputes, setOpenDisputes] = useState(0);

  useEffect(() => {
    const verificationsQuery = query(
      collection(db, 'farmerVerifications'),
      where('status', '==', 'pending')
    );

    const unsubscribeVerifications = onSnapshot(verificationsQuery, (snapshot) => {
      setPendingVerifications(snapshot.size);
    });
    
    const disputesQuery = query(
      collection(db, 'disputes'),
      where('status', '==', 'open')
    );
    const unsubscribeDisputes = onSnapshot(disputesQuery, (snapshot) => {
        setOpenDisputes(snapshot.size);
    });

    return () => {
        unsubscribeVerifications();
        unsubscribeDisputes();
    }
  }, []);

  const navItems: NavItem[] = [
    { href: '/admin/dashboard', title: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/users', title: 'Manage Users', icon: Users },
    {
      href: '/admin/verifications',
      title: 'Verifications',
      icon: UserCheck,
      badge: pendingVerifications > 0 ? String(pendingVerifications) : undefined,
    },
    { href: '/admin/listings', title: 'Produce Listings', icon: ShoppingBasket },
    { 
      href: '/admin/disputes', 
      title: 'Disputes', 
      icon: MessageSquareWarning,
      badge: openDisputes > 0 ? String(openDisputes) : undefined,
    },
    { href: '/admin/alerts', title: 'Push Alerts', icon: ShieldAlert },
    { href: '/admin/trust-scores', title: 'Trust Scores', icon: Star },
    { href: '/admin/analytics', title: 'Analytics', icon: BarChart4 },
  ];

  return (
    <RouteGuard allowedRoles={['admin']}>
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <div className="hidden border-r bg-card md:block">
          <div className="flex h-full max-h-screen flex-col gap-2">
            <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
              <Logo className="h-8" />
            </div>
            <div className="flex-1">
              <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
                <MainNav navItems={navItems} />
              </nav>
            </div>
          </div>
        </div>
        <div className="flex flex-col">
          <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6">
            {/* Mobile Nav Trigger can go here */}
            <div className="w-full flex-1">
              {/* Optional: Add search bar */}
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
