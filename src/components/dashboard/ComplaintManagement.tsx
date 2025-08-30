"use client";

import { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, query, where, QueryConstraint } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ShieldQuestion, CheckCircle, Clock, Loader2, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Complaint } from '@/types';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from '../ui/separator';
import { useAuth } from '@/hooks/useAuth';

export function ComplaintManagement() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const { toast } = useToast();
  const { member } = useAuth();

  useEffect(() => {
    if (!member) return;

    let q;
    if (member.role === 'hec' && member.hall) {
      q = query(collection(db, 'complaints'), where('hall', '==', member.hall));
    } else {
      q = query(collection(db, 'complaints'));
    }

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const complaintsData: Complaint[] = [];
      querySnapshot.forEach((doc) => {
        complaintsData.push({ id: doc.id, ...doc.data() } as Complaint);
      });
      setComplaints(complaintsData.sort((a, b) => b.createdAt.toDate().getTime() - a.createdAt.toDate().getTime()));
      setLoading(false);
    }, (error) => {
        console.error("Error fetching complaints: ", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [member]);

  const handleStatusChange = async (id: string, status: 'In Progress' | 'Resolved') => {
    const complaintRef = doc(db, 'complaints', id);
    try {
      await updateDoc(complaintRef, { status });
      toast({
        title: 'Status Updated',
        description: `Complaint ${id} marked as ${status}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Could not update the complaint status.',
      });
    }
  };

  const handleViewDetails = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setIsDetailsOpen(true);
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Open': return 'destructive';
      case 'In Progress': return 'secondary';
      case 'Resolved': return 'default';
      default: return 'outline';
    }
  };
  
  const getUrgencyVariant = (urgency: string) => {
    switch (urgency) {
      case 'High': return 'destructive';
      case 'Medium': return 'secondary';
      case 'Low': return 'default';
      default: return 'outline';
    }
  };

  return (
    <>
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-destructive/10 rounded-full">
            <ShieldQuestion className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <CardTitle>Complaint Management</CardTitle>
            <CardDescription>View and manage all student complaints for IITK.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
           <div className="flex justify-center items-center h-48">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Details</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {complaints.map((complaint) => (
                <TableRow key={complaint.id}>
                  <TableCell className="whitespace-nowrap">{complaint.studentName}</TableCell>
                  <TableCell>{complaint.subject}</TableCell>
                  <TableCell className="whitespace-nowrap">{complaint.createdAt ? format(complaint.createdAt.toDate(), 'PPP') : 'N/A'}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(complaint.status)}>{complaint.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" onClick={() => handleViewDetails(complaint)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View
                    </Button>
                  </TableCell>
                  <TableCell className="text-right space-x-2 whitespace-nowrap">
                    <Button variant="secondary" size="sm" onClick={() => handleStatusChange(complaint.id, 'In Progress')} disabled={complaint.status !== 'Open'}>
                      <Clock className="mr-2 h-4 w-4" />
                      In Progress
                    </Button>
                    <Button variant="default" size="sm" onClick={() => handleStatusChange(complaint.id, 'Resolved')} disabled={complaint.status === 'Resolved'}>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Resolve
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        )}
      </CardContent>
    </Card>

    {selectedComplaint && (
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>{selectedComplaint.subject}</DialogTitle>
                    <DialogDescription>
                        Full complaint details submitted by {selectedComplaint.studentName}.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="grid grid-cols-3 gap-4 text-sm">
                       <div>
                            <p className="text-muted-foreground">Student</p>
                            <p className="font-medium">{selectedComplaint.studentName}</p>
                       </div>
                       <div>
                            <p className="text-muted-foreground">Submitted</p>
                            <p className="font-medium">{selectedComplaint.createdAt ? format(selectedComplaint.createdAt.toDate(), 'PPP p') : 'N/A'}</p>
                       </div>
                        <div>
                            <p className="text-muted-foreground">Category</p>
                            <p className="font-medium">{selectedComplaint.category}</p>
                       </div>
                       <div>
                            <p className="text-muted-foreground">Urgency</p>
                            <div><Badge variant={getUrgencyVariant(selectedComplaint.urgency)}>{selectedComplaint.urgency}</Badge></div>
                       </div>
                       <div>
                            <p className="text-muted-foreground">Status</p>
                            <div><Badge variant={getStatusVariant(selectedComplaint.status)}>{selectedComplaint.status}</Badge></div>
                       </div>
                       <div>
                            <p className="text-muted-foreground">Hall</p>
                            <p className="font-medium">{selectedComplaint.hall || "N/A"}</p>
                       </div>
                    </div>
                    <Separator />
                    <div>
                        <h4 className="font-semibold mb-2">Full Description</h4>
                        <p className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-md">
                           {selectedComplaint.description}
                        </p>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )}
    </>
  );
}
