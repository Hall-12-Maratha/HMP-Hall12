"use client";

import { useState, useMemo } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Member, UserRole } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Search, UserX, CheckCircle, XCircle, Eye, Mail, Phone, Hash, Home } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { Separator } from '../ui/separator';

interface UserManagementTableProps {
  users: Member[];
  loading: boolean;
}

type ProfileStatusFilter = "all" | "complete" | "incomplete";

const getGoogleDriveImageUrl = (url: string | undefined): string => {
  if (!url) return "";
  const match = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match) {
    const fileId = match[1];
    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }
  return url;
};

export function UserManagementTable({ users, loading }: UserManagementTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingUsers, setUpdatingUsers] = useState<Record<string, boolean>>({});
  const [profileStatusFilter, setProfileStatusFilter] = useState<ProfileStatusFilter>('all');
  const { toast } = useToast();
  
  const isProfileComplete = (user: Member) => {
    return !!user.rollNumber && !!user.mobileNumber && !!user.photoUrl;
  }

  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const searchMatch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchTerm.toLowerCase());

      const profileComplete = isProfileComplete(user);
      const statusMatch = profileStatusFilter === 'all' ||
                          (profileStatusFilter === 'complete' && profileComplete) ||
                          (profileStatusFilter === 'incomplete' && !profileComplete);
      
      return searchMatch && statusMatch;
    });
  }, [users, searchTerm, profileStatusFilter]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
    }
  };

  const handleRoleChange = async (uid: string, newRole: UserRole) => {
    setUpdatingUsers(prev => ({ ...prev, [uid]: true }));
    try {
      const userRef = doc(db, 'members', uid);
      await updateDoc(userRef, { role: newRole });
      toast({
        title: 'Role Updated',
        description: `User role has been successfully changed to ${newRole}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error Updating Role',
        description: 'Failed to update user role.',
      });
    } finally {
      setUpdatingUsers(prev => ({ ...prev, [uid]: false }));
    }
  };

  const handleVerificationChange = async (uid: string, verified: boolean) => {
    setUpdatingUsers(prev => ({ ...prev, [uid]: true }));
    try {
      const userRef = doc(db, 'members', uid);
      await updateDoc(userRef, { verified });
      toast({
        title: 'Verification Status Updated',
        description: `User has been ${verified ? 'verified' : 'un-verified'}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error Updating Verification',
        description: 'Failed to update user verification status.',
      });
    } finally {
      setUpdatingUsers(prev => ({ ...prev, [uid]: false }));
    }
  };
  
  const handleProfileLockChange = async (uid: string, locked: boolean) => {
    setUpdatingUsers(prev => ({ ...prev, [uid]: true }));
    try {
      const userRef = doc(db, 'members', uid);
      await updateDoc(userRef, { profileLocked: locked });
      toast({
        title: 'Profile Lock Status Updated',
        description: `User profile has been ${locked ? 'locked' : 'unlocked'}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error Updating Profile Lock',
        description: 'Failed to update profile lock status.',
      });
    } finally {
      setUpdatingUsers(prev => ({ ...prev, [uid]: false }));
    }
  };

  const getRoleVariant = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'destructive';
      case 'hec': return 'secondary';
      case 'mess_manager': return 'outline';
      default: return 'default';
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Management</CardTitle>
        <CardDescription>View, search, and manage all Hall 12 HMP users.</CardDescription>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              className="pl-8"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
           <Select onValueChange={(value: ProfileStatusFilter) => setProfileStatusFilter(value)} defaultValue="all">
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by profile status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="complete">Complete</SelectItem>
              <SelectItem value="incomplete">Incomplete</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        ) : (
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Profile Status</TableHead>
                  <TableHead className="text-center">Verified</TableHead>
                  <TableHead className="text-center">Profile Locked</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                  <TableRow key={user.uid}>
                    <TableCell>
                      <div className="font-medium">{user.name}</div>
                      <div className="text-sm text-muted-foreground">{user.email}</div>
                    </TableCell>
                    <TableCell>
                        {user.createdAt ? formatDistanceToNow(user.createdAt.toDate(), { addSuffix: true }) : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Select
                        defaultValue={user.role}
                        onValueChange={(value: UserRole) => handleRoleChange(user.uid, value)}
                        disabled={updatingUsers[user.uid]}
                      >
                        <SelectTrigger className="w-[150px]">
                          <SelectValue>
                            <Badge variant={getRoleVariant(user.role)}>{user.role}</Badge>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="student">Student</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="hec">HEC</SelectItem>
                          <SelectItem value="mess_manager">Mess Manager</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                        {isProfileComplete(user) ? (
                            <Badge variant="default" className="bg-green-500 hover:bg-green-600">
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Complete
                            </Badge>
                        ) : (
                            <Badge variant="destructive">
                                <XCircle className="mr-2 h-4 w-4" />
                                Incomplete
                            </Badge>
                        )}
                    </TableCell>
                    <TableCell className="text-center">
                        <div className='flex justify-center items-center gap-2'>
                        {updatingUsers[user.uid] ? <Loader2 className="h-4 w-4 animate-spin" /> : 
                            <Switch
                                checked={user.verified}
                                onCheckedChange={(checked) => handleVerificationChange(user.uid, checked)}
                                aria-label="Verification status"
                            />
                        }
                        </div>
                    </TableCell>
                     <TableCell className="text-center">
                        <div className='flex justify-center items-center gap-2'>
                        {updatingUsers[user.uid] ? <Loader2 className="h-4 w-4 animate-spin" /> : 
                            <Switch
                                checked={!!user.profileLocked}
                                onCheckedChange={(checked) => handleProfileLockChange(user.uid, checked)}
                                aria-label="Profile lock status"
                            />
                        }
                        </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">View Details</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>User Details</DialogTitle>
                            <DialogDescription>Full profile information for {user.name}.</DialogDescription>
                          </DialogHeader>
                          <div className="py-4 space-y-4">
                            <div className="flex items-center gap-4">
                              <Avatar className="h-20 w-20 border">
                                <AvatarImage src={getGoogleDriveImageUrl(user.photoUrl)} alt={user.name} />
                                <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <h3 className="text-xl font-bold">{user.name}</h3>
                                <Badge variant={getRoleVariant(user.role)}>{user.role}</Badge>
                              </div>
                            </div>
                            <Separator />
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-muted-foreground"><Hash className="h-4 w-4" /> Roll No: <span className="font-medium text-foreground">{user.rollNumber || "Not Provided"}</span></div>
                                <div className="flex items-center gap-2 text-muted-foreground"><Mail className="h-4 w-4" /> Email: <span className="font-medium text-foreground">{user.email}</span></div>
                                <div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-4 w-4" /> Mobile: <span className="font-medium text-foreground">{user.mobileNumber || "Not Provided"}</span></div>
                                <div className="flex items-center gap-2 text-muted-foreground"><Home className="h-4 w-4" /> Hall: <span className="font-medium text-foreground">{user.hall || "Not Provided"}</span></div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                )) : (
                    <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center">
                           <div className="flex flex-col items-center justify-center text-center p-10">
                                <UserX className="w-12 h-12 text-muted-foreground mb-4" />
                                <h2 className="text-xl font-semibold">No Users Found</h2>
                                <p className="text-muted-foreground mt-2">No users matched your search criteria.</p>
                            </div>
                        </TableCell>
                    </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
