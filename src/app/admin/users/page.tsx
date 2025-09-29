'use client';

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
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Star } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const users = [
  { id: 'farmer-1', name: 'Ramesh Kumar', email: 'farmer@krishisetu.com', role: 'farmer', status: 'Verified', trustScore: 88 },
  { id: 'buyer-1', name: 'Priya Sharma', email: 'buyer@krishisetu.com', role: 'buyer', status: 'Active', trustScore: null },
  { id: 'admin-1', name: 'Admin User', email: 'admin@krishisetu.com', role: 'admin', status: 'Active', trustScore: null },
  { id: 'farmer-2', name: 'Sita Devi', email: 'farmer2@example.com', role: 'farmer', status: 'Pending', trustScore: 25 },
  { id: 'farmer-3', name: 'Gopal Verma', email: 'farmer3@example.com', role: 'farmer', status: 'Rejected', trustScore: 0 },
];

export default function AdminUsersPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Users</CardTitle>
        <CardDescription>
          View and manage all users on the platform.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Trust Score</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant={user.role === 'admin' ? 'destructive' : 'secondary'}>{user.role}</Badge>
                </TableCell>
                <TableCell>
                  {user.trustScore !== null ? (
                     <div className="flex items-center gap-1">
                        {user.trustScore}
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                     </div>
                  ): 'N/A'}
                </TableCell>
                <TableCell>
                    <Badge variant={
                      user.status === 'Verified' ? 'outline'
                      : user.status === 'Active' ? 'default'
                      : user.status === 'Pending' ? 'secondary'
                      : 'destructive'
                    }>{user.status}</Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Deactivate</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
