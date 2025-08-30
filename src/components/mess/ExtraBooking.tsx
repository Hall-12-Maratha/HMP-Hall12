"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, onSnapshot, doc, addDoc, serverTimestamp, getDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Member, ExtraItem, MessBill } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Search, User, PlusCircle, MinusCircle, ShoppingCart } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog"
import { format } from 'date-fns';
import { Separator } from '../ui/separator';

export function ExtraBooking() {
  const [rollNumber, setRollNumber] = useState('');
  const [student, setStudent] = useState<Member | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dailyExtras, setDailyExtras] = useState<ExtraItem[]>([]);
  const [cart, setCart] = useState<Record<string, {item: ExtraItem, quantity: number}>>({});
  const [booking, setBooking] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!student || !student.hall) return;

    const extrasQuery = query(
      collection(db, 'daily_extras'),
      where('hall', '==', student.hall)
    );

    const unsubscribe = onSnapshot(extrasQuery, (snapshot) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const extras: ExtraItem[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        const itemDate = (data.date as Timestamp).toDate();
        itemDate.setHours(0,0,0,0);

        if (itemDate.getTime() === today.getTime() && data.finished !== true) {
            extras.push({ id: doc.id, ...data } as ExtraItem);
        }
      });
      setDailyExtras(extras);
    });

    return () => unsubscribe();
  }, [student]);
  
  const handleSearch = async () => {
    if (!rollNumber) return;
    setLoading(true);
    setStudent(null);
    try {
      const q = query(collection(db, 'members'), where('rollNumber', '==', rollNumber));
      const querySnapshot = await getDocs(q);
      if (querySnapshot.empty) {
        toast({ variant: 'destructive', title: 'Not Found', description: 'No student found with that roll number.' });
      } else {
        const studentData = querySnapshot.docs[0].data() as Member;
        setStudent(studentData);
        setIsDialogOpen(true);
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to search for student.' });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  };

  const handleAddToCart = (item: ExtraItem) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[item.id]) {
        newCart[item.id].quantity += 1;
      } else {
        newCart[item.id] = { item, quantity: 1 };
      }
      return newCart;
    });
  };
  
  const handleRemoveFromCart = (itemId: string) => {
      setCart(prev => {
          const newCart = { ...prev };
          delete newCart[itemId];
          return newCart;
      })
  };

  const handleQuantityChange = (itemId: string, quantity: number) => {
    if (quantity < 1) {
        handleRemoveFromCart(itemId);
        return;
    }
    setCart(prev => ({
        ...prev,
        [itemId]: { ...prev[itemId], quantity },
    }));
  };

  const handleBooking = async () => {
    if (!student || Object.keys(cart).length === 0) return;
    setBooking(true);
    try {
        const billPromises = Object.values(cart).map(cartItem => {
            if (cartItem.quantity <= 0) return null;
            const billData: Omit<MessBill, 'id'> = {
                studentId: student.uid,
                item: cartItem.item.name,
                quantity: cartItem.quantity,
                price: cartItem.item.price,
                date: serverTimestamp(),
            };
            return addDoc(collection(db, 'messBills'), billData);
        }).filter(Boolean);

        if (billPromises.length > 0) {
            await Promise.all(billPromises);
            toast({ title: 'Success!', description: 'Extra items have been booked successfully.' });
        }
        
        setCart({});
        setIsDialogOpen(false);
        setRollNumber('');
    } catch(error) {
        toast({ variant: 'destructive', title: 'Booking Failed', description: 'Could not book the items.'})
    } finally {
        setBooking(false);
    }
  }

  const cartTotal = Object.values(cart).reduce((total, {item, quantity}) => total + (item.price * quantity), 0);

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Extra Item Booking</CardTitle>
        <CardDescription>Book extra food items for a student by entering their roll number.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex w-full max-w-sm items-center space-x-2">
            <Input 
                type="text" 
                placeholder="Enter Roll Number" 
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                onKeyDown={handleKeyDown}
            />
            <Button onClick={handleSearch} disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                Find Student
            </Button>
        </div>

        {student && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Book Extras for {student.name} ({student.hall})</DialogTitle>
                <DialogDescription>Select items from today's extras list for {student.hall}. They will be added to the student's mess bill.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-2 gap-6 py-4">
                <div className="space-y-4">
                    <h3 className="font-semibold">Available Items</h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {dailyExtras.length > 0 ? dailyExtras.map(item => (
                            <div key={item.id} className="flex justify-between items-center p-2 border rounded-md">
                                <div>
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-sm text-muted-foreground">₹{item.price.toFixed(2)}</p>
                                </div>
                                <Button size="icon" variant="outline" onClick={() => handleAddToCart(item)}><PlusCircle /></Button>
                            </div>
                        )) : <p className="text-muted-foreground text-center py-10">No extras available for {student.hall} right now.</p>}
                    </div>
                </div>
                <div className="space-y-4">
                    <h3 className="font-semibold">Cart <ShoppingCart className="inline-block" /></h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {Object.values(cart).map(({item, quantity}) => (
                            <div key={item.id} className="flex justify-between items-center p-2 bg-muted/50 rounded-md">
                                <div>
                                    <p className="font-medium">{item.name}</p>
                                    <p className="text-sm text-muted-foreground">₹{(item.price * quantity).toFixed(2)}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                     <Input 
                                        type="number" 
                                        className="w-16 h-8"
                                        value={quantity}
                                        onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value, 10) || 0)}
                                        min="0"
                                     />
                                     <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive" onClick={() => handleRemoveFromCart(item.id)}><MinusCircle /></Button>
                                </div>
                            </div>
                        ))}
                         {Object.keys(cart).length === 0 && <p className="text-muted-foreground text-center py-10">Cart is empty</p>}
                    </div>
                    {Object.keys(cart).length > 0 && (
                        <>
                            <Separator />
                            <div className="flex justify-between font-bold text-lg">
                                <span>Total:</span>
                                <span>₹{cartTotal.toFixed(2)}</span>
                            </div>
                        </>
                    )}
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleBooking} disabled={booking || Object.keys(cart).length === 0}>
                    {booking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShoppingCart className="mr-2" />}
                    Confirm Booking
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}
