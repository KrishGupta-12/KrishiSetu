'use client';

import { useState } from 'react';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { UserRole, UserStatus } from '@/hooks/use-auth';


const initialUsers = [
  { id: 'farmer-1', name: 'Ramesh Kumar', email: 'farmer@krishisetu.com', role: 'farmer' as UserRole, status: 'Verified' as UserStatus, trustScore: 88 },
  { id: 'buyer-1', name: 'Priya Sharma', email: 'buyer@krishisetu.com', role: 'buyer' as UserRole, status: 'Active' as UserStatus, trustScore: null },
  { id: 'admin-1', name: 'Admin User', email: 'admin@krishisetu.com', role: 'admin' as UserRole, status: 'Active' as UserStatus, trustScore: null },
  { id: 'farmer-2', name: 'Sita Devi', email: 'farmer2@example.com', role: 'farmer' as UserRole, status: 'Pending' as UserStatus, trustScore: 25 },
  { id: 'farmer-3', name: 'Gopal Verma', email: 'farmer3@example.com', role: 'farmer' as UserRole, status: 'Rejected' as UserStatus, trustScore: 0 },
];

export default function AdminUsersPage() {
    const [users, setUsers] = useState(initialUsers);
    const [editingUser, setEditingUser] = useState<typeof initialUsers[0] | null>(null);
    const [selectedRole, setSelectedRole] = useState<UserRole | undefined>();
    const { toast } = useToast();

    const handleEditUser = (user: typeof initialUsers[0]) => {
        setEditingUser(user);
        setSelectedRole(user.role);
    };

    const handleSaveChanges = () => {
        if (!editingUser || !selectedRole) return;

        setUsers(prev => prev.map(u => u.id === editingUser.id ? { ...u, role: selectedRole } : u));
        toast({ title: "User Updated", description: `Role for ${editingUser.name} has been changed to ${selectedRole}.` });
        setEditingUser(null);
        setSelectedRole(undefined);
    };

    const handleDeactivate = (userId: string, userName: string) => {
         setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'Inactive' as UserStatus } : u));
         toast({ variant: 'destructive', title: "User Deactivated", description: `${userName} has been deactivated.` });
    };

  return (
    <>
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
                  <Badge variant={user.role === 'admin' ? 'destructive' : 'secondary'} className="capitalize">{user.role}</Badge>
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
                      <Button aria-haspopup="true" size="icon" variant="ghost" disabled={user.role === 'admin'}>
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onSelect={() => handleEditUser(user)}>Edit Role</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onSelect={() => handleDeactivate(user.id, user.name)}>Deactivate</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Edit User Role</DialogTitle>
                <DialogDescription>
                    Change the role for {editingUser?.name}.
                </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select value={selectedRole} onValueChange={(value: UserRole) => setSelectedRole(value)}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="farmer">Farmer</SelectItem>
                            <SelectItem value="buyer">Buyer</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setEditingUser(null)}>Cancel</Button>
                <Button onClick={handleSaveChanges}>Save Changes</Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
    </>
  );
}
