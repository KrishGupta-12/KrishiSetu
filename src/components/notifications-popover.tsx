
'use client';

import { useState, useEffect } from 'react';
import { Bell, ShoppingCart, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy, Timestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import type { Order } from '@/hooks/use-inquiries';

interface Alert {
  id: string;
  message: string;
  createdAt: Timestamp;
}

export function NotificationsPopover() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;

    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const threeDaysAgoTimestamp = Timestamp.fromDate(threeDaysAgo);

    const ordersQuery = query(
      collection(db, 'orders'),
      where('farmerAuthUid', '==', user.id),
      where('createdAt', '>=', threeDaysAgoTimestamp),
      orderBy('createdAt', 'desc')
    );

    const alertsQuery = query(
      collection(db, 'alerts'),
      where('createdAt', '>=', threeDaysAgoTimestamp),
      orderBy('createdAt', 'desc')
    );

    const unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
      setOrders(ordersData);
    });

    const unsubscribeAlerts = onSnapshot(alertsQuery, (snapshot) => {
      const alertsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Alert));
      setAlerts(alertsData);
    });

    return () => {
      unsubscribeOrders();
      unsubscribeAlerts();
    };
  }, [user]);

  useEffect(() => {
    setUnreadCount(orders.length + alerts.length);
  }, [orders, alerts]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-white text-xs items-center justify-center">{unreadCount}</span>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Notifications</h4>
            <p className="text-sm text-muted-foreground">
              Recent orders and alerts from the last 3 days.
            </p>
          </div>
          <Tabs defaultValue="orders" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="orders">Orders ({orders.length})</TabsTrigger>
              <TabsTrigger value="alerts">Alerts ({alerts.length})</TabsTrigger>
            </TabsList>
            <ScrollArea className="h-64">
              <TabsContent value="orders" className="p-1">
                {orders.length > 0 ? (
                  orders.map(order => (
                    <div key={order.id} className="p-2 hover:bg-secondary/50 rounded-md">
                      <div className="flex items-start gap-3">
                        <ShoppingCart className="h-4 w-4 mt-1 text-primary" />
                        <div>
                          <p className="text-sm font-medium">New order from {order.buyerName}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.createdAt ? formatDistanceToNow(order.createdAt.toDate(), { addSuffix: true }) : ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-10">No new orders.</p>
                )}
              </TabsContent>
              <TabsContent value="alerts" className="p-1">
                {alerts.length > 0 ? (
                  alerts.map(alert => (
                    <div key={alert.id} className="p-2 hover:bg-secondary/50 rounded-md">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-4 w-4 mt-1 text-destructive" />
                        <div>
                          <p className="text-sm font-medium">Admin Alert</p>
                          <p className="text-sm text-muted-foreground">{alert.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {alert.createdAt ? formatDistanceToNow(alert.createdAt.toDate(), { addSuffix: true }) : ''}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-10">No new alerts.</p>
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>
        </div>
      </PopoverContent>
    </Popover>
  );
}
