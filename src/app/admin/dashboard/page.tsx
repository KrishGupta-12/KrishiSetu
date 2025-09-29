'use client';
import Link from 'next/link';
import {
  Activity,
  Users,
  ShoppingBasket,
  DollarSign,
  BarChart,
  UserCheck,
} from 'lucide-react';
import { useState, useEffect } from 'react';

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
import { collection, onSnapshot, query, where } from 'firebase/firestore';


const chartData = [
  { month: "January", users: 186, listings: 80 },
  { month: "February", users: 305, listings: 200 },
  { month: "March", users: 237, listings: 120 },
  { month: "April", users: 73, listings: 190 },
  { month: "May", users: 209, listings: 130 },
  { month: "June", users: 214, listings: 140 },
]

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

export default function AdminDashboard() {
    const [totalUsers, setTotalUsers] = useState(0);
    const [pendingVerifications, setPendingVerifications] = useState(0);

    useEffect(() => {
        const usersUnsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
            setTotalUsers(snapshot.size);
        });

        const verificationsQuery = query(collection(db, 'verifications'), where('status', '==', 'Pending'));
        const verificationsUnsubscribe = onSnapshot(verificationsQuery, (snapshot) => {
            setPendingVerifications(snapshot.size);
        });

        return () => {
            usersUnsubscribe();
            verificationsUnsubscribe();
        };
    }, []);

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
            <p className="text-xs text-muted-foreground">+2 from last month (mock)</p>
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
            <div className="text-2xl font-bold">+2350</div>
            <p className="text-xs text-muted-foreground">+180.1% from last month (mock)</p>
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
            <div className="text-2xl font-bold">+12,234</div>
            <p className="text-xs text-muted-foreground">+19% from last month (mock)</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Platform Growth</CardTitle>
            <CardDescription>User and produce listing trends (mock data).</CardDescription>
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
                  tickFormatter={(value) => value.slice(0, 3)}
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
                <TableRow>
                  <TableCell>
                    <div className="font-medium">farmer@...</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">New Listing</Badge>
                  </TableCell>
                  <TableCell className="text-right">2m ago</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <div className="font-medium">admin@...</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="default" className="bg-destructive">Pushed Alert</Badge>
                  </TableCell>
                  <TableCell className="text-right">10m ago</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <div className="font-medium">buyer@...</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">Contacted Farmer</Badge>
                  </TableCell>
                  <TableCell className="text-right">30m ago</TableCell>
                </TableRow>
                 <TableRow>
                  <TableCell>
                    <div className="font-medium">farmer2@...</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">New User</Badge>
                  </TableCell>
                  <TableCell className="text-right">1h ago</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <div className="font-medium">farmer@...</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">Crop Advisory</Badge>
                  </TableCell>
                  <TableCell className="text-right">2h ago</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
