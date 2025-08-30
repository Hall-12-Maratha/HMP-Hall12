"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, getCountFromServer, QueryConstraint } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Member, MessBill } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Search, User, Receipt, Mail, Phone, Hash, Home, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { Separator } from '../ui/separator';
import { useAuth } from '@/hooks/useAuth';


export function StudentLookup() {
  const [rollNumber, setRollNumber] = useState('');
  const [student, setStudent] = useState<Member | null>(null);
  const [messBills, setMessBills] = useState<MessBill[]>([]);
  const [totalBill, setTotalBill] = useState(0);
  const [loading, setLoading] = useState(false);
  const [totalStudents, setTotalStudents] = useState(0);
  const { toast } = useToast();
  const { member } = useAuth();

  useEffect(() => {
    const fetchStudentCount = async () => {
        if (!member) return;
        try {
            let countQuery;
            if (member.role === 'admin') {
                countQuery = query(collection(db, 'members'), where('role', '==', 'student'));
            } else if (member.role === 'mess_manager' && member.hall) {
                countQuery = query(collection(db, 'members'), where('hall', '==', member.hall), where('role', '==', 'student'));
            } else {
                return;
            }
            const countSnapshot = await getCountFromServer(countQuery);
            setTotalStudents(countSnapshot.data().count);
        } catch (error) {
            console.error("Failed to fetch student count:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not load total student count.' });
        }
    }
    fetchStudentCount();
  }, [member, toast]);

  const handleSearch = async () => {
    const trimmedRollNumber = rollNumber.trim();
    if (!trimmedRollNumber || !member) return;
    if (member.role === 'mess_manager' && !member.hall) {
      toast({ variant: 'destructive', title: 'Action Not Allowed', description: 'You are not assigned to a hall. Please contact an admin.' });
      return;
    }

    setLoading(true);
    setStudent(null);
    setMessBills([]);
    setTotalBill(0);
    
    try {
      const queryConstraints: QueryConstraint[] = [
          where('rollNumber', '==', trimmedRollNumber)
      ];

      if (member.role === 'mess_manager') {
          queryConstraints.push(where('hall', '==', member.hall));
      }

      const studentQuery = query(collection(db, 'members'), ...queryConstraints);
      const studentSnapshot = await getDocs(studentQuery);

      if (studentSnapshot.empty) {
        let message = `No student with that roll number found.`;
        if (member.role === 'mess_manager') {
            message = `No student with that roll number found in ${member.hall}.`;
        }
        toast({ variant: 'destructive', title: 'Not Found', description: message });
        setLoading(false);
        return;
      } 
      
      const studentData = { uid: studentSnapshot.docs[0].id, ...studentSnapshot.docs[0].data() } as Member;
      setStudent(studentData);

      // Fetch mess bills for the found student
      const billsQuery = query(collection(db, 'messBills'), where('studentId', '==', studentData.uid));
      const billsSnapshot = await getDocs(billsQuery);

      const allBills: MessBill[] = [];
      billsSnapshot.forEach(doc => {
        allBills.push({ id: doc.id, ...doc.data() } as MessBill);
      });

      const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      const monthlyBills = allBills.filter(bill => bill.date?.toDate() >= firstDayOfMonth);

      const total = monthlyBills.reduce((acc, bill) => acc + bill.price * (bill.quantity || 1), 0);
      
      const sortedBills = monthlyBills.sort((a,b) => b.date.toDate().getTime() - a.date.toDate().getTime())
      
      setMessBills(sortedBills);
      setTotalBill(total);

    } catch (error) {
      console.error("Search failed:", error);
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

  const getTitle = () => {
    if (member?.role === 'admin') return 'All Students';
    if (member?.role === 'mess_manager') return `Students in ${member.hall || 'N/A'}`;
    return 'Total Students';
  }

   const getDescription = () => {
    if (member?.role === 'admin') return 'Find any student by roll number to view their details and mess bill.';
    if (member?.role === 'mess_manager') return `Find a student in your hall (${member.hall || 'N/A'}) by roll number.`;
    return 'Find a student.';
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-full">
            <User className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <CardTitle>Student Lookup</CardTitle>
            <CardDescription>{getDescription()}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex w-full max-w-sm items-center space-x-2">
          <Input 
            type="text" 
            placeholder="Enter Roll Number" 
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <Button onClick={handleSearch} disabled={loading || (member?.role === 'mess_manager' && !member.hall)}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
            Search
          </Button>
        </div>

         {totalStudents > 0 && (
            <div className="p-4 bg-muted border rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Users className="w-6 h-6 text-muted-foreground" />
                    <p className="font-medium">Total {getTitle()}</p>
                </div>
                <p className="text-2xl font-bold text-primary">{totalStudents}</p>
            </div>
        )}
        
        {student && (
          <div className="mt-8 p-4 md:p-6 border rounded-lg bg-muted/20">
            <div className="grid md:grid-cols-2 gap-6">
                {/* Student Details Column */}
                <div className="space-y-4">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-20 w-20 border-4 border-primary">
                            <AvatarImage src={student.photoUrl} alt={student.name} />
                            <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <h2 className="text-2xl font-bold">{student.name}</h2>
                            <Badge variant={student.verified ? "default" : "destructive"}>{student.verified ? "Verified" : "Not Verified"}</Badge>
                        </div>
                    </div>
                    <Separator />
                    <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground"><Hash className="h-4 w-4" /> Roll No: <span className="font-medium text-foreground">{student.rollNumber}</span></div>
                        <div className="flex items-center gap-2 text-muted-foreground"><Mail className="h-4 w-4" /> Email: <span className="font-medium text-foreground">{student.email}</span></div>
                        <div className="flex items-center gap-2 text-muted-foreground"><Phone className="h-4 w-4" /> Mobile: <span className="font-medium text-foreground">{student.mobileNumber || "Not Provided"}</span></div>
                        <div className="flex items-center gap-2 text-muted-foreground"><Home className="h-4 w-4" /> Hall: <span className="font-medium text-foreground">{student.hall}</span></div>
                    </div>
                </div>

                {/* Mess Bill Column */}
                <Card>
                  <CardHeader>
                    <CardTitle>Current Mess Bill</CardTitle>
                    <div className="flex justify-between items-baseline">
                        <CardDescription>Total for this month.</CardDescription>
                        <p className="text-2xl font-bold text-primary">₹{totalBill.toFixed(2)}</p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="font-medium mb-2">Recent Transactions:</p>
                    <div className="space-y-2">
                        {messBills.slice(0, 3).map(bill => (
                            <div key={bill.id} className="flex justify-between items-center text-sm p-2 rounded-md bg-background">
                                <div>
                                    <p className="font-medium">{bill.item}</p>
                                    <p className="text-xs text-muted-foreground">{bill.date ? format(bill.date.toDate(), 'do MMM, yyyy') : 'N/A'}</p>
                                </div>
                                <p className="font-semibold">₹{(bill.price * (bill.quantity || 1)).toFixed(2)}</p>
                            </div>
                        ))}
                        {messBills.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No transactions this month.</p>}
                    </div>
                  </CardContent>
                  <CardFooter>
                     <Dialog>
                        <DialogTrigger asChild>
                           <Button variant="outline" className="w-full" disabled={messBills.length === 0}><Receipt className="mr-2"/>View Full Bill Breakdown</Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl">
                            <DialogHeader>
                            <DialogTitle>Mess Bill for {student.name}</DialogTitle>
                            <DialogDescription>Itemized breakdown of all mess expenses for this month.</DialogDescription>
                            </DialogHeader>
                            <div className="max-h-[60vh] overflow-y-auto">
                               <Table>
                                <TableHeader>
                                    <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Item</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead className="text-right">Price</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {messBills.map(bill => (
                                    <TableRow key={bill.id}>
                                        <TableCell>{bill.date ? format(bill.date.toDate(), 'PPP') : 'N/A'}</TableCell>
                                        <TableCell>{bill.item}</TableCell>
                                        <TableCell>{bill.quantity || 1}</TableCell>
                                        <TableCell className="text-right">₹{bill.price.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">₹{(bill.price * (bill.quantity || 1)).toFixed(2)}</TableCell>
                                    </TableRow>
                                    ))}
                                </TableBody>
                                </Table>
                            </div>
                        </DialogContent>
                     </Dialog>
                  </CardFooter>
                </Card>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
