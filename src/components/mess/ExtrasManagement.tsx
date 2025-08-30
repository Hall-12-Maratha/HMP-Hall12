"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { collection, addDoc, serverTimestamp, query, onSnapshot, where, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { PlusCircle, Loader2, List, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { ExtraItem } from '@/types';
import { Badge } from '../ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const extraItemSchema = z.object({
  name: z.string().min(2, 'Item name is required'),
  price: z.coerce.number().min(0, 'Price must be a positive number'),
  availableFrom: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)'),
  availableTo: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (HH:mm)'),
});

export function ExtrasManagement() {
  const { toast } = useToast();
  const { member } = useAuth();
  const [dailyExtras, setDailyExtras] = useState<ExtraItem[]>([]);
  const [loading, setLoading] = useState(true);
  const hall = "Hall 12";

  const form = useForm<z.infer<typeof extraItemSchema>>({
    resolver: zodResolver(extraItemSchema),
    defaultValues: { name: '', price: 0, availableFrom: '18:00', availableTo: '20:00' },
  });

  useEffect(() => {
    const q = query(
      collection(db, 'daily_extras'), 
      where('hall', '==', hall)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const items: ExtraItem[] = [];
      snapshot.forEach(doc => {
         const data = doc.data();
         const itemDate = (data.date as Timestamp).toDate();
         itemDate.setHours(0,0,0,0);

         if(itemDate.getTime() === today.getTime()){
            items.push({ id: doc.id, ...data } as ExtraItem)
         }
      });
      setDailyExtras(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [hall]);

  const onSubmit = async (values: z.infer<typeof extraItemSchema>) => {
    try {
      const today = new Date();
      today.setHours(0,0,0,0);
      
      await addDoc(collection(db, 'daily_extras'), {
        ...values,
        hall,
        date: Timestamp.fromDate(today),
        finished: false,
      });
      toast({ title: 'Success', description: 'New extra item has been added for today.' });
      form.reset();
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to add the item.' });
    }
  };

  const handleToggleFinished = async (id: string, currentStatus: boolean | undefined) => {
    const itemRef = doc(db, 'daily_extras', id);
    const newStatus = currentStatus === undefined ? true : !currentStatus;
    try {
      await updateDoc(itemRef, { finished: newStatus });
      toast({
        title: 'Status Updated',
        description: `Item has been marked as ${newStatus ? 'Finished' : 'Available'}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Could not update the item status.',
      });
    }
  };


  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Add New Extra Item</CardTitle>
          <CardDescription>Add a new food item available for students to book in the Hall 12 mess for today.</CardDescription>
        </CardHeader>
        <CardContent>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Item Name</FormLabel>
                        <FormControl><Input placeholder="e.g., Chicken Biryani" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                    <FormItem>
                        <FormLabel>Price (₹)</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                    )}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="availableFrom"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Available From</FormLabel>
                            <FormControl><Input type="time" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="availableTo"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Available To</FormLabel>
                            <FormControl><Input type="time" {...field} /></FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </div>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2" />}
                    Add Item
                </Button>
                </form>
            </Form>
        </CardContent>
      </Card>
      
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Today's Extra Items</CardTitle>
          <CardDescription>List of all extra items available for booking in the Hall 12 mess today.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-3">
              {dailyExtras.map(item => (
                <div key={item.id} className="flex justify-between items-center p-3 border rounded-lg bg-muted/20">
                  <div className="space-y-1">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-muted-foreground"><Clock className="inline-block mr-1 h-4 w-4" />{item.availableFrom} - {item.availableTo}</p>
                     <Badge variant={item.finished ? "destructive" : "default"}>
                      {item.finished ? "Finished" : "Available"}
                    </Badge>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="font-bold text-lg text-primary">₹{item.price.toFixed(2)}</p>
                    <Button 
                      size="sm"
                      variant={item.finished ? "secondary" : "destructive"}
                      onClick={() => handleToggleFinished(item.id, item.finished)}
                    >
                      {item.finished ? <CheckCircle className="mr-2"/> : <XCircle className="mr-2" />}
                      {item.finished ? 'Re-List' : 'Finish'}
                    </Button>
                  </div>
                </div>
              ))}
              {dailyExtras.length === 0 && <p className="text-center text-muted-foreground py-10">No extra items added for today.</p>}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
