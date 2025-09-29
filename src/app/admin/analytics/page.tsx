

'use client';
import { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Pie, PieChart, Cell, Line, LineChart, Legend } from "recharts";
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import type { User, UserRole } from '@/hooks/use-auth';
import type { Order } from '@/hooks/use-inquiries';
import type { Produce } from '@/hooks/use-produce';

interface CropDoctorHistory {
    id: string;
    createdAt: Timestamp;
}

interface TrustScore {
    trustScore: number;
}

const chartConfig: ChartConfig = {
  users: { label: "New Users", color: "hsl(var(--chart-1))" },
  listings: { label: "New Listings", color: "hsl(var(--chart-2))" },
  sales: { label: "Sales (Rs. )", color: "hsl(var(--chart-3))" },
};

const regionalConfig: ChartConfig = {
    sales: { label: "Sales (Rs. )", color: "hsl(var(--chart-1))" },
    farmers: { label: "Active Farmers", color: "hsl(var(--chart-2))" },
};


export default function AnalyticsPage() {
    const [totalSales, setTotalSales] = useState(0);
    const [activeUsers, setActiveUsers] = useState(0);
    const [avgTrustScore, setAvgTrustScore] = useState(0);
    const [aiAdvisories, setAiAdvisories] = useState(0);
    const [monthlyData, setMonthlyData] = useState<any[]>([]);
    const [userRolesData, setUserRolesData] = useState<any[]>([]);
    const [produceCategoryData, setProduceCategoryData] = useState<any[]>([]);
    const [regionalData, setRegionalData] = useState<any[]>([]);

    useEffect(() => {
        // Orders listener for Total Sales
        const ordersQuery = query(collection(db, 'orders'));
        const ordersUnsubscribe = onSnapshot(ordersQuery, (snapshot) => {
            const total = snapshot.docs
                .map(doc => doc.data() as Order)
                .filter(order => order.status === 'delivered')
                .reduce((sum, order) => sum + order.totalPayable, 0);
            setTotalSales(total);
            
            // Aggregate regional sales data
            const regionalSales = snapshot.docs
                .map(doc => doc.data() as Order)
                .filter(order => order.status === 'delivered')
                .reduce((acc, order) => {
                    // This is a simplification. A real app would join user data.
                    // For now, we can't get the state from the order directly.
                    // This will be updated later if user location is added to orders.
                    return acc;
                }, {} as {[key: string]: number});
            
            // This part is incomplete as we don't have location on orders.
        });

        // Users listener for Active Users and Role Distribution
        const usersQuery = query(collection(db, 'users'));
        const usersUnsubscribe = onSnapshot(usersQuery, (snapshot) => {
            const users = snapshot.docs.map(doc => doc.data() as User);
            setActiveUsers(users.filter(u => u.status === 'Active' || u.status === 'Verified').length);

            const roles = users.reduce((acc, user) => {
                acc[user.role] = (acc[user.role] || 0) + 1;
                return acc;
            }, {} as Record<UserRole, number>);
            setUserRolesData([
                { name: 'Farmers', value: roles.farmer || 0, fill: 'hsl(var(--chart-1))' },
                { name: 'Buyers', value: roles.buyer || 0, fill: 'hsl(var(--chart-2))' },
                { name: 'Admins', value: roles.admin || 0, fill: 'hsl(var(--chart-5))' },
            ]);
        });

        // Crop Doctor History listener
        const advisoriesQuery = query(collection(db, 'cropDoctorHistory'));
        const advisoriesUnsubscribe = onSnapshot(advisoriesQuery, (snapshot) => {
            setAiAdvisories(snapshot.size);
        });

        // Trust Scores listener
        const trustScoresQuery = query(collection(db, 'trustScores'));
        const trustScoresUnsubscribe = onSnapshot(trustScoresQuery, (snapshot) => {
            const scores = snapshot.docs.map(doc => (doc.data() as TrustScore).trustScore);
            if (scores.length > 0) {
                const avg = scores.reduce((sum, score) => sum + score, 0) / scores.length;
                setAvgTrustScore(Math.round(avg));
            }
        });
        
        // Produce listener for Category Distribution
        const produceQuery = query(collection(db, 'produce'));
        const produceUnsubscribe = onSnapshot(produceQuery, (snapshot) => {
            const produce = snapshot.docs.map(doc => doc.data() as Produce);
            const categories = produce.reduce((acc, item) => {
                acc[item.cropName] = (acc[item.cropName] || 0) + 1;
                return acc;
            }, {} as {[key: string]: number});
            
            const categoryFills = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];
            setProduceCategoryData(Object.entries(categories).map(([name, value], i) => ({
                name,
                value,
                fill: categoryFills[i % categoryFills.length],
            })));
        });

        // Combined listener for monthly growth chart
        const growthUnsubscribe = onSnapshot(query(collection(db, 'users')), (usersSnapshot) => {
            onSnapshot(query(collection(db, 'produce')), (produceSnapshot) => {
                 const monthlyAgg: {[key: string]: { month: string, users?: number, listings?: number, sales?: number }} = {};
                 
                 usersSnapshot.docs.forEach(doc => {
                     const user = doc.data();
                     if (user.createdAt instanceof Timestamp) {
                         const month = format(user.createdAt.toDate(), 'yyyy-MM');
                         if (!monthlyAgg[month]) monthlyAgg[month] = { month };
                         monthlyAgg[month].users = (monthlyAgg[month].users || 0) + 1;
                     }
                 });

                 produceSnapshot.docs.forEach(doc => {
                     const item = doc.data();
                     if (item.listedAt instanceof Timestamp) {
                         const month = format(item.listedAt.toDate(), 'yyyy-MM');
                         if (!monthlyAgg[month]) monthlyAgg[month] = { month };
                         monthlyAgg[month].listings = (monthlyAgg[month].listings || 0) + 1;
                     }
                 });
                 
                 setMonthlyData(Object.values(monthlyAgg).sort((a,b) => a.month.localeCompare(b.month)));
            });
        });


        return () => {
            ordersUnsubscribe();
            usersUnsubscribe();
            advisoriesUnsubscribe();
            trustScoresUnsubscribe();
            produceUnsubscribe();
            growthUnsubscribe();
        }
    }, []);

  return (
    <div className="flex flex-col gap-6">
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader>
                <CardTitle>Total Sales</CardTitle>
                <CardDescription>Total transaction value from delivered orders</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold">Rs. {totalSales.toLocaleString()}</p>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Active Users</CardTitle>
                <CardDescription>Users with 'Active' or 'Verified' status</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold">{activeUsers}</p>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Avg. Trust Score</CardTitle>
                <CardDescription>Average score across all farmers</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold">{avgTrustScore}</p>
                 <p className={`text-xs font-semibold ${avgTrustScore > 70 ? 'text-green-600' : avgTrustScore > 40 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {avgTrustScore > 70 ? 'Healthy' : avgTrustScore > 40 ? 'Moderate' : 'Low'}
                 </p>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>AI Advisories</CardTitle>
                <CardDescription>Total AI advisories generated</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold">{aiAdvisories.toLocaleString()}</p>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Platform Growth Overview</CardTitle>
          <CardDescription>Monthly new users and produce listings.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[350px] w-full">
            <BarChart data={monthlyData} margin={{ top: 20, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(value) => format(new Date(value), 'MMM yy')} />
              <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--chart-1))" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Bar yAxisId="left" dataKey="users" fill="var(--color-users)" radius={4} name="New Users" />
              <Bar yAxisId="left" dataKey="listings" fill="var(--color-listings)" radius={4} name="New Listings" />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>User Role Distribution</CardTitle>
            <CardDescription>Breakdown of all registered users by their role.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ChartContainer config={{}} className="h-[250px] w-full">
                <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie data={userRolesData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, value, index }) => {
                        const RADIAN = Math.PI / 180;
                        const radius = 25 + innerRadius + (outerRadius - innerRadius);
                        const x = cx + radius * Math.cos(-midAngle * RADIAN);
                        const y = cy + radius * Math.sin(-midAngle * RADIAN);

                        return (
                        <text x={x} y={y} fill="hsl(var(--foreground))" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-xs">
                           {userRolesData[index].name} ({value})
                        </text>
                        );
                    }}/>
                </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Produce by Category</CardTitle>
             <CardDescription>Active listings distribution across categories.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
             <ChartContainer config={{}} className="h-[250px] w-full">
                <PieChart>
                    <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                    <Pie data={produceCategoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80}>
                         {produceCategoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                    </Pie>
                     <Legend layout="vertical" align="right" verticalAlign="middle" />
                </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
