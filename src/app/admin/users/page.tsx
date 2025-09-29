
'use client';

import { useState, useMemo, useEffect } from 'react';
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
import type { UserRole, UserStatus, User } from '@/hooks/use-auth';
import { Input } from '@/components/ui/input';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, doc, updateDoc, query, getDocs } from 'firebase/firestore';


type UserFilter = {
    role: 'all' | UserRole;
    status: 'all' | UserStatus;
    search: string;
}

interface TrustScore {
    trustScore: number;
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [trustScores, setTrustScores] = useState<Record<string, number>>({});
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [selectedRole, setSelectedRole] = useState<UserRole | undefined>();
    const { toast } = useToast();
    const [filters, setFilters] = useState<UserFilter>({ role: 'all', status: 'all', search: '' });

     useEffect(() => {
        const usersUnsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
            const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
            setUsers(usersData);
        });
        
        const trustScoresUnsubscribe = onSnapshot(collection(db, 'trustScores'), (snapshot) => {
            const scoresData: Record<string, number> = {};
            snapshot.docs.forEach(doc => {
                // The document ID in trustScores is the farmer's digitalId
                scoresData[doc.id] = (doc.data() as TrustScore).trustScore;
            });
            setTrustScores(scoresData);
        });

        return () => {
            usersUnsubscribe();
            trustScoresUnsubscribe();
        }
    }, []);

    const handleEditUser = (user: User) => {
        setEditingUser(user);
        setSelectedRole(user.role);
    };

    const handleSaveChanges = async () => {
        if (!editingUser || !selectedRole) return;

        const userDocRef = doc(db, 'users', editingUser.id);
        await updateDoc(userDocRef, { role: selectedRole });

        toast({ title: "User Updated", description: `Role for ${editingUser.name} has been changed to ${selectedRole}.` });
        setEditingUser(null);
        setSelectedRole(undefined);
    };

    const handleDeactivate = async (userId: string, userName: string) => {
         const userDocRef = doc(db, 'users', userId);
         await updateDoc(userDocRef, { status: 'Inactive' });
         toast({ variant: 'destructive', title: "User Deactivated", description: `${userName} has been deactivated.` });
    };

    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const searchMatch = user.name?.toLowerCase().includes(filters.search.toLowerCase()) || user.email.toLowerCase().includes(filters.search.toLowerCase());
            const roleMatch = filters.role === 'all' || user.role === filters.role;
            const statusMatch = filters.status === 'all' || user.status === filters.status;
            return searchMatch && roleMatch && statusMatch;
        });
    }, [users, filters]);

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
        <div className="flex items-center gap-4 mb-6">
            <Input 
                placeholder="Search by name or email..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({...prev, search: e.target.value}))}
                className="max-w-sm"
            />
             <Select value={filters.role} onValueChange={(value: UserFilter['role']) => setFilters(f => ({...f, role: value}))}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by Role" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Roles</SelectItem>
                    <SelectItem value="farmer">Farmer</SelectItem>
                    <SelectItem value="buyer">Buyer</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
            </Select>
            <Select value={filters.status} onValueChange={(value: UserFilter['status']) => setFilters(f => ({...f, status: value}))}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Verified">Verified</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Rejected">Rejected</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                    <SelectItem value="On Hold">On Hold</SelectItem>
                </SelectContent>
            </Select>
        </div>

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
            {filteredUsers.map((user) => (
              <TableRow key={user.id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant={user.role === 'admin' ? 'destructive' : 'secondary'} className="capitalize">{user.role}</Badge>
                </TableCell>
                <TableCell>
                  {user.role === 'farmer' && trustScores[user.digitalId] !== undefined ? (
                     <div className="flex items-center gap-1">
                        {trustScores[user.digitalId]}
                        <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                     </div>
                  ): 'N/A'}
                </TableCell>
                <TableCell>
                    <Badge variant={
                      user.status === 'Verified' || user.status === 'Active' ? 'outline'
                      : user.status === 'Pending' ? 'secondary'
                      : 'destructive'
                    } className={user.status === 'Verified' || user.status === 'Active' ? 'border-green-600 text-green-700' : ''}>
                      {user.status}
                    </Badge>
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
                      <DropdownMenuItem className="text-destructive" onSelect={() => handleDeactivate(user.id, user.name || user.email)}>Deactivate</DropdownMenuItem>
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
