
'use client';
import Link from 'next/link';
import {
  Activity,
  Users,
  ShoppingBasket,
  UserCheck,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { format, formatDistanceToNow } from 'date-fns';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Bar as BarRechart, BarChart as RechartsBarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, where, Timestamp, orderBy, limit } from 'firebase/firestore';


const chartConfig = {
  users: {
    label: "Users",
    color: "hsl(var(--chart-1))",
  },
  listings: {
    label: "Listings",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

interface ActivityItem {
    type: 'New User' | 'New Listing' | 'Crop Advisory';
    user: string;
    timestamp: Timestamp;
}

export default function AdminDashboard() {
    const [totalUsers, setTotalUsers] = useState(0);
    const [produceListingsCount, setProduceListingsCount] = useState(0);
    const [aiAdvisoriesCount, setAiAdvisoriesCount] = useState(0);
    const [pendingVerifications, setPendingVerifications] = useState(0);
    const [chartData, setChartData] = useState([]);
    const [recentActivities, setRecentActivities] = useState<ActivityItem[]>([]);

    useEffect(() => {
        const usersUnsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
            setTotalUsers(snapshot.size);
            
            const monthlyUserCounts = snapshot.docs.reduce((acc, doc) => {
                const user = doc.data();
                if (user.createdAt instanceof Timestamp) {
                    const month = format(user.createdAt.toDate(), 'yyyy-MM');
                    acc[month] = (acc[month] || 0) + 1;
                }
                return acc;
            }, {});

            setChartData(prev => {
                 const newChartData = {...prev};
                 Object.keys(monthlyUserCounts).forEach(month => {
                     newChartData[month] = {...newChartData[month], month, users: monthlyUserCounts[month]};
                 });
                 return Object.values(newChartData).sort((a: any,b: any) => a.month.localeCompare(b.month));
            });
        });

        const produceUnsubscribe = onSnapshot(collection(db, 'produce'), (snapshot) => {
            setProduceListingsCount(snapshot.size);
            
            const monthlyProduceCounts = snapshot.docs.reduce((acc, doc) => {
                const produce = doc.data();
                if (produce.listedAt instanceof Timestamp) {
                    const month = format(produce.listedAt.toDate(), 'yyyy-MM');
                    acc[month] = (acc[month] || 0) + 1;
                }
                return acc;
            }, {});

             setChartData(prev => {
                 const newChartData = {...prev};
                 Object.keys(monthlyProduceCounts).forEach(month => {
                     newChartData[month] = {...newChartData[month], month, listings: monthlyProduceCounts[month]};
                 });
                 return Object.values(newChartData).sort((a: any, b: any) => a.month.localeCompare(b.month));
            });
        });

        const advisoriesUnsubscribe = onSnapshot(collection(db, 'cropDoctorHistory'), (snapshot) => {
            setAiAdvisoriesCount(snapshot.size);
        });

        const verificationsQuery = query(collection(db, 'farmerVerifications'), where('status', '==', 'pending'));
        const verificationsUnsubscribe = onSnapshot(verificationsQuery, (snapshot) => {
            setPendingVerifications(snapshot.size);
        });
        
        // Listeners for Recent Activities
        const recentUsersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(5));
        const recentUsersUnsub = onSnapshot(recentUsersQuery, snapshot => {
            const activities = snapshot.docs.map(doc => ({ type: 'New User', user: doc.data().name || doc.data().email, timestamp: doc.data().createdAt } as ActivityItem));
            setRecentActivities(prev => [...prev.filter(act => act.type !== 'New User'), ...activities].sort((a,b) => b.timestamp.toMillis() - a.timestamp.toMillis()).slice(0, 5));
        });

        const recentListingsQuery = query(collection(db, 'produce'), orderBy('listedAt', 'desc'), limit(5));
        const recentListingsUnsub = onSnapshot(recentListingsQuery, snapshot => {
            const activities = snapshot.docs.map(doc => ({ type: 'New Listing', user: doc.data().farmerName, timestamp: doc.data().listedAt } as ActivityItem));
            setRecentActivities(prev => [...prev.filter(act => act.type !== 'New Listing'), ...activities].sort((a,b) => b.timestamp.toMillis() - a.timestamp.toMillis()).slice(0, 5));
        });
        
        const recentAdvisoriesQuery = query(collection(db, 'cropDoctorHistory'), orderBy('createdAt', 'desc'), limit(5));
        const recentAdvisoriesUnsub = onSnapshot(recentAdvisoriesQuery, snapshot => {
            const activities = snapshot.docs.map(doc => ({ type: 'Crop Advisory', user: doc.data().userId.substring(0,8), timestamp: doc.data().createdAt } as ActivityItem));
            setRecentActivities(prev => [...prev.filter(act => act.type !== 'Crop Advisory'), ...activities].sort((a,b) => b.timestamp.toMillis() - a.timestamp.toMillis()).slice(0, 5));
        });


        return () => {
            usersUnsubscribe();
            produceUnsubscribe();
            advisoriesUnsubscribe();
            verificationsUnsubscribe();
            recentUsersUnsub();
            recentListingsUnsub();
            recentAdvisoriesUnsub();
        };
    }, []);
    
    const renderActivityBadge = (type: ActivityItem['type']) => {
        switch(type) {
            case 'New User': return <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">{type}</Badge>;
            case 'New Listing': return <Badge variant="outline">{type}</Badge>;
            case 'Crop Advisory': return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">{type}</Badge>;
            default: return <Badge>{type}</Badge>;
        }
    }


  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Produce Listings
            </CardTitle>
            <ShoppingBasket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{produceListingsCount}</div>
          </CardContent>
        </Card>
         <Card
          className="cursor-pointer hover:bg-accent/10 transition-colors"
        >
          <Link href="/admin/verifications">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Verifications</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{pendingVerifications}</div>
              <p className="text-xs text-muted-foreground">New farmer profiles to review</p>
            </CardContent>
          </Link>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Advisories</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{aiAdvisoriesCount}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Platform Growth</CardTitle>
            <CardDescription>User and produce listing trends.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <RechartsBarChart accessibilityLayer data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => format(new Date(value), 'MMM')}
                />
                <YAxis />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dashed" />}
                />
                <BarRechart dataKey="users" fill="var(--color-users)" radius={4} />
                <BarRechart dataKey="listings" fill="var(--color-listings)" radius={4} />
              </RechartsBarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>A log of recent platform events.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Activity</TableHead>
                  <TableHead className="text-right">Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActivities.length > 0 ? recentActivities.map((activity, index) => (
                    <TableRow key={index}>
                        <TableCell>
                            <div className="font-medium">{activity.user}</div>
                        </TableCell>
                        <TableCell>
                            {renderActivityBadge(activity.type)}
                        </TableCell>
                        <TableCell className="text-right text-xs text-muted-foreground">
                            {activity.timestamp ? formatDistanceToNow(activity.timestamp.toDate(), { addSuffix: true }) : ''}
                        </TableCell>
                    </TableRow>
                )) : (
                    <TableRow>
                        <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">
                            No recent activities.
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    