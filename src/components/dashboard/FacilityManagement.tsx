"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, doc, updateDoc, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PlusCircle, Loader2, List, Wrench, AlertCircle, Trash2, User } from 'lucide-react';
import { Facility, Rental } from '@/types';
import { Badge } from '../ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const facilitySchema = z.object({
  name: z.string().min(2, 'Item name is required'),
  category: z.string().min(2, 'Category is required'),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
});

export function FacilityManagement() {
  const { toast } = useToast();
  const { member } = useAuth();
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [activeRentals, setActiveRentals] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);
  const hall = "Hall 12";

  const form = useForm<z.infer<typeof facilitySchema>>({
    resolver: zodResolver(facilitySchema),
    defaultValues: { name: '', category: 'Sports Kit', description: '', imageUrl: '' },
  });

  useEffect(() => {
    const q = query(collection(db, 'facilities'), where('hall', '==', hall));
    const unsubscribeFacilities = onSnapshot(q, (snapshot) => {
      const items: Facility[] = [];
      snapshot.forEach(doc => {
        items.push({ id: doc.id, ...doc.data() } as Facility);
      });
      setFacilities(items.sort((a,b) => a.name.localeCompare(b.name)));
      setLoading(false);
    });

    const rentalsQuery = query(collection(db, 'rentals'), where('hall', '==', hall), where('status', '==', 'Active'));
    const unsubscribeRentals = onSnapshot(rentalsQuery, (snapshot) => {
        const rentals: Rental[] = [];
        snapshot.forEach(doc => {
            rentals.push({ id: doc.id, ...doc.data() } as Rental);
        });
        setActiveRentals(rentals);
    });

    return () => {
        unsubscribeFacilities();
        unsubscribeRentals();
    };
  }, [hall]);

  const onSubmit = async (values: z.infer<typeof facilitySchema>) => {
    try {
      await addDoc(collection(db, 'facilities'), {
        ...values,
        hall,
        status: 'Available',
        createdAt: serverTimestamp(),
      });
      toast({ title: 'Success', description: 'New facility has been added.' });
      form.reset();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to add the facility.' });
    }
  };

  const handleStatusChange = async (id: string, status: Facility['status']) => {
    const facilityRef = doc(db, 'facilities', id);
    try {
      await updateDoc(facilityRef, { status });
      toast({ title: 'Status Updated', description: `Facility status has been updated to ${status}.` });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Update Failed', description: 'Could not update facility status.' });
    }
  };

  const handleDelete = async (id: string) => {
    const rentalQuery = query(
        collection(db, 'rentals'), 
        where('facilityId', '==', id), 
        where('status', '==', 'Active'),
        where('hall', '==', hall)
    );
    const rentalSnapshot = await getDocs(rentalQuery);
    if (!rentalSnapshot.empty) {
        toast({ variant: 'destructive', title: 'Deletion Failed', description: 'This facility has active rentals and cannot be deleted.' });
        return;
    }

    try {
        await updateDoc(doc(db, 'facilities', id), {status: 'Under Maintenance'}); 
         toast({ title: 'Facility Removed', description: 'The facility has been marked as Under Maintenance.'});
    } catch (error) {
         toast({ variant: 'destructive', title: 'Delete Failed', description: 'Could not remove the facility.' });
    }
  }

  const getStatusVariant = (status: Facility['status']) => {
    switch (status) {
      case 'Available': return 'default';
      case 'In Use': return 'secondary';
      case 'Under Maintenance': return 'destructive';
      default: return 'outline';
    }
  }

  const getRenterName = (facilityId: string) => {
      const rental = activeRentals.find(r => r.facilityId === facilityId);
      return rental ? rental.studentName : null;
  }

  return (
    <div className="grid md:grid-cols-2 gap-8 items-start">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Add New Facility</CardTitle>
          <CardDescription>Add a new facility available for students in Hall 12.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Facility Name</FormLabel>
                      <FormControl><Input placeholder="e.g., Basketball" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="Sports Kit">Sports Kit</SelectItem>
                                <SelectItem value="Electronics">Electronics</SelectItem>
                                <SelectItem value="Common Room">Common Room</SelectItem>
                                <SelectItem value="Music Room">Music Room</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl><Textarea placeholder="Any specific details about the facility" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="imageUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image URL (Optional)</FormLabel>
                      <FormControl><Input placeholder="https://example.com/image.png" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2" />}
                  Add Facility
                </Button>
              </form>
            </Form>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Hall 12 Facilities</CardTitle>
          <CardDescription>List of all facilities available for rental in Hall 12.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
              {facilities.map(item => {
                  const renterName = getRenterName(item.id);
                  return (
                    <div key={item.id} className="flex justify-between items-center p-3 border rounded-lg bg-muted/20">
                      <div className="space-y-1">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm text-muted-foreground">{item.category}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant={getStatusVariant(item.status)}>{item.status}</Badge>
                            {item.status === 'In Use' && renterName && (
                                <Badge variant="outline" className="flex items-center gap-1">
                                    <User className="h-3 w-3" />
                                    {renterName}
                                </Badge>
                            )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Select onValueChange={(value: Facility['status']) => handleStatusChange(item.id, value)} defaultValue={item.status} disabled={item.status === 'In Use'}>
                            <SelectTrigger className="w-[150px]">
                                <SelectValue placeholder="Update Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Available">Available</SelectItem>
                                <SelectItem value="Under Maintenance">Under Maintenance</SelectItem>
                            </SelectContent>
                        </Select>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="icon" disabled={item.status === 'In Use'}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action will mark the facility as 'Under Maintenance' and it will not be available for rent.
                                    This cannot be undone by you.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(item.id)}>Continue</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  );
              })}
              {facilities.length === 0 && <p className="text-center text-muted-foreground py-10">No facilities added for Hall 12 yet.</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
