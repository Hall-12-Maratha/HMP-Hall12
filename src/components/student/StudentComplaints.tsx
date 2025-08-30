"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { collection, addDoc, serverTimestamp, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Shield, Send, Loader2, MessageSquare, Star } from 'lucide-react';
import { Complaint } from '@/types';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const complaintSchema = z.object({
  category: z.string().min(1, 'Category is required'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  urgency: z.enum(['Low', 'Medium', 'High']),
});

export function StudentComplaints() {
  const { member } = useAuth();
  const { toast } = useToast();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  const form = useForm<z.infer<typeof complaintSchema>>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      category: 'Mess',
      subject: '',
      description: '',
      urgency: 'Medium',
    },
  });

  useEffect(() => {
    if (!member) return;
    setLoading(true);
    const q = query(
      collection(db, 'complaints'),
      where('studentId', '==', member.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const userComplaints: Complaint[] = [];
      snapshot.forEach(doc => userComplaints.push({ id: doc.id, ...doc.data() } as Complaint));
      // Sort client-side
      userComplaints.sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return b.createdAt.toDate().getTime() - a.createdAt.toDate().getTime();
        }
        return 0;
      });
      setComplaints(userComplaints);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [member]);

  const onSubmit = async (values: z.infer<typeof complaintSchema>) => {
    if (!member) return;
    try {
      await addDoc(collection(db, 'complaints'), {
        ...values,
        studentId: member.uid,
        studentName: member.name,
        hall: member.hall || null,
        createdAt: serverTimestamp(),
        status: 'Open',
      });
      toast({
        title: 'Complaint Submitted',
        description: 'Your complaint has been sent to the HEC for review.',
      });
      form.reset();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: 'Could not submit your complaint. Please try again.',
      });
    }
  };
  
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Open': return 'destructive';
      case 'In Progress': return 'secondary';
      case 'Resolved': return 'default';
      default: return 'outline';
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <Card className="shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-4">
              <div className="p-3 bg-destructive/10 rounded-full">
                  <Shield className="w-6 h-6 text-destructive" />
              </div>
              <div>
                  <CardTitle>Submit a Complaint</CardTitle>
                  <CardDescription>File a complaint regarding hostel or mess issues.</CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                                <SelectItem value="Mess">Mess</SelectItem>
                                <SelectItem value="Hostel">Hostel</SelectItem>
                                <SelectItem value="Academics">Academics</SelectItem>
                                <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                 />
                 <FormField
                    control={form.control}
                    name="urgency"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Urgency</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select urgency" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="Low">Low</SelectItem>
                                <SelectItem value="Medium">Medium</SelectItem>
                                <SelectItem value="High">High</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
              </div>
              <FormField
                control={form.control}
                name="subject"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Leaking pipe in washroom" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Please provide detailed information about the issue." {...field} rows={5}/>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Submit Complaint
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
           <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500/10 rounded-full">
                  <MessageSquare className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                  <CardTitle>Your Complaint History</CardTitle>
                  <CardDescription>Track the status of your submitted complaints.</CardDescription>
              </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
             <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
             </div>
          ) : (
            <Accordion type="single" collapsible className="w-full">
                {complaints.map(complaint => (
                    <AccordionItem key={complaint.id} value={complaint.id}>
                        <AccordionTrigger>
                            <div className="flex justify-between w-full pr-4">
                                <span className="font-medium truncate">{complaint.subject}</span>
                                <Badge variant={getStatusVariant(complaint.status)}>{complaint.status}</Badge>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="space-y-2 px-2 text-sm text-muted-foreground">
                                <p><strong>Category:</strong> {complaint.category}</p>
                                <p><strong>Urgency:</strong> {complaint.urgency}</p>
                                <p><strong>Submitted:</strong> {complaint.createdAt ? format(complaint.createdAt.toDate(), 'PPP p') : 'N/A'}</p>
                                <p className="pt-2">{complaint.description}</p>
                                {complaint.status === 'Resolved' && (
                                    <div className="pt-4 border-t mt-4">
                                        <h4 className="font-semibold text-foreground mb-2">Feedback on Resolution</h4>
                                        <div className="flex items-center gap-2">
                                            {[1,2,3,4,5].map(star => (
                                                <button key={star}><Star className="h-5 w-5 text-yellow-400" /></button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
