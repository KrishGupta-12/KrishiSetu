'use client';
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

const monthlyData = [
  { month: "Jan", users: 186, listings: 80, sales: 12000 },
  { month: "Feb", users: 305, listings: 200, sales: 28000 },
  { month: "Mar", users: 237, listings: 120, sales: 19000 },
  { month: "Apr", users: 73, listings: 190, sales: 21000 },
  { month: "May", users: 209, listings: 130, sales: 25000 },
  { month: "Jun", users: 214, listings: 140, sales: 27000 },
];

const chartConfig: ChartConfig = {
  users: { label: "New Users", color: "hsl(var(--chart-1))" },
  listings: { label: "New Listings", color: "hsl(var(--chart-2))" },
  sales: { label: "Sales (Rs.)", color: "hsl(var(--chart-3))" },
};

const userRolesData = [
  { name: 'Farmers', value: 854, fill: 'hsl(var(--chart-1))' },
  { name: 'Buyers', value: 350, fill: 'hsl(var(--chart-2))' },
  { name: 'Admins', value: 5, fill: 'hsl(var(--chart-5))' },
];

const produceCategoryData = [
  { name: 'Vegetables', value: 400, fill: 'hsl(var(--chart-1))' },
  { name: 'Grains', value: 300, fill: 'hsl(var(--chart-2))' },
  { name: 'Fruits', value: 300, fill: 'hsl(var(--chart-3))' },
  { name: 'Spices', value: 200, fill: 'hsl(var(--chart-4))' },
];

const regionalData = [
    { state: 'Maharashtra', sales: 45000, farmers: 250 },
    { state: 'Karnataka', sales: 32000, farmers: 180 },
    { state: 'Punjab', sales: 60000, farmers: 320 },
    { state: 'Uttar Pradesh', sales: 55000, farmers: 400 },
    { state: 'Gujarat', sales: 28000, farmers: 150 },
];

const regionalConfig: ChartConfig = {
    sales: { label: "Sales (Rs.)", color: "hsl(var(--chart-1))" },
    farmers: { label: "Active Farmers", color: "hsl(var(--chart-2))" },
};

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col gap-6">
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader>
                <CardTitle>Total Sales</CardTitle>
                <CardDescription>Total transaction value this month</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold">Rs. 1,12,000</p>
                 <p className="text-xs text-muted-foreground">+15.2% from last month</p>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Active Users</CardTitle>
                <CardDescription>Users active in the last 30 days</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold">980</p>
                 <p className="text-xs text-muted-foreground">+50 since yesterday</p>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Avg. Trust Score</CardTitle>
                <CardDescription>Average score across all farmers</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold">78</p>
                 <p className="text-xs text-muted-foreground text-green-600">Healthy</p>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>AI Advisories</CardTitle>
                <CardDescription>Total AI advisories generated</CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-3xl font-bold">12,234</p>
                 <p className="text-xs text-muted-foreground">+19% from last month</p>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Platform Growth Overview</CardTitle>
          <CardDescription>Monthly new users, listings, and sales volume.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[350px] w-full">
            <BarChart data={monthlyData} margin={{ top: 20, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
              <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--chart-1))" />
              <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--chart-3))" tickFormatter={(value) => `Rs. ${value/1000}k`} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Bar yAxisId="left" dataKey="users" fill="var(--color-users)" radius={4} />
              <Bar yAxisId="left" dataKey="listings" fill="var(--color-listings)" radius={4} />
              <Line yAxisId="right" type="monotone" dataKey="sales" stroke="var(--color-sales)" strokeWidth={2} dot={{ r: 4 }} />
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
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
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
       <Card>
        <CardHeader>
          <CardTitle>Regional Performance</CardTitle>
          <CardDescription>Sales and farmer concentration by state.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={regionalConfig} className="h-[350px] w-full">
            <BarChart data={regionalData}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="state" tickLine={false} tickMargin={10} axisLine={false} />
              <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--chart-1))" tickFormatter={(value) => `Rs. ${value/1000}k`} />
              <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--chart-2))" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Legend />
              <Bar yAxisId="left" dataKey="sales" name="Sales (Rs.)" fill="var(--color-sales)" radius={4} />
              <Bar yAxisId="right" dataKey="farmers" name="Farmers" fill="var(--color-farmers)" radius={4} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
