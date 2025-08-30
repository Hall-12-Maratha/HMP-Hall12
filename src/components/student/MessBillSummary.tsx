"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { MessBill } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Receipt, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

export function MessBillSummary() {
  const { member } = useAuth();
  const [bills, setBills] = useState<MessBill[]>([]);
  const [totalBill, setTotalBill] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!member) return;
    setLoading(true);

    const q = query(
      collection(db, 'messBills'), 
      where('studentId', '==', member.uid)
    );
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allBills: MessBill[] = [];
      snapshot.forEach(doc => {
        allBills.push({ id: doc.id, ...doc.data() } as MessBill);
      });

      const today = new Date();
      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthlyBills = allBills.filter(bill => bill.date.toDate() >= firstDayOfMonth);
      
      let total = 0;
      monthlyBills.forEach(bill => {
        total += bill.price * (bill.quantity || 1);
      });

      // Sort by date client-side
      monthlyBills.sort((a, b) => b.date.toDate().getTime() - a.date.toDate().getTime());
      setBills(monthlyBills);
      setTotalBill(total);
      setLoading(false);
    }, (error) => {
        console.error("Error fetching mess bills: ", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [member]);

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-row items-start justify-between">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-full">
                <Receipt className="w-6 h-6 text-primary" />
            </div>
            <div>
                <CardTitle>Mess Bill Summary</CardTitle>
                <CardDescription>Your itemized mess bill for the current month.</CardDescription>
            </div>
        </div>
        <div className="text-right">
            <p className="text-sm text-muted-foreground">Current Total</p>
            <p className="text-3xl font-bold text-primary">₹{totalBill.toFixed(2)}</p>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
             <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
             </div>
        ) : (
            <div className="border rounded-md overflow-hidden">
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead className="text-right">Total Price</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {bills.map(bill => (
                    <TableRow key={bill.id}>
                        <TableCell>{format(bill.date.toDate(), 'PPP')}</TableCell>
                        <TableCell className="font-medium">{bill.item}</TableCell>
                        <TableCell>{bill.quantity || 1}</TableCell>
                        <TableCell className="text-right font-semibold">₹{(bill.price * (bill.quantity || 1)).toFixed(2)}</TableCell>
                    </TableRow>
                    ))}
                    {bills.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={4} className="h-24 text-center">No transactions this month.</TableCell>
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
