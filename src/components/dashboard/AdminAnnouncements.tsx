"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Megaphone, Send, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Checkbox } from '../ui/checkbox';
import { UserRole } from '@/types';
import { Input } from '../ui/input';

const roles: UserRole[] = ['student', 'hec', 'mess_manager', 'admin'];

const announcementSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  targetRoles: z.array(z.string()).refine(value => value.some(item => item), {
    message: 'You have to select at least one role.',
  }),
});

export function AdminAnnouncements() {
  const { member } = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof announcementSchema>>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: '',
      content: '',
      targetRoles: [],
    },
  });

  const onSubmit = async (values: z.infer<typeof announcementSchema>) => {
    if (!member || member.role !== 'admin') return;

    const isGlobal = values.targetRoles.length === roles.length;

    try {
      await addDoc(collection(db, 'announcements'), {
        title: values.title,
        content: values.content,
        authorName: member.name,
        authorRole: member.role,
        createdAt: serverTimestamp(),
        targetScope: isGlobal ? 'global' : 'role',
        targetRoles: isGlobal ? [] : values.targetRoles,
        targetHall: null,
      });
      toast({
        title: 'Announcement Published!',
        description: 'The announcement has been sent to the selected roles.',
      });
      form.reset();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Publishing Failed',
        description: 'Could not publish the announcement.',
      });
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 rounded-full">
            <Megaphone className="w-6 h-6 text-indigo-500" />
          </div>
          <div>
            <CardTitle>Admin Announcements</CardTitle>
            <CardDescription>Create and send announcements to specific user roles or globally.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter announcement title" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Content</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Write your announcement here..." {...field} rows={6} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="targetRoles"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Target Roles</FormLabel>
                    <p className="text-sm text-muted-foreground">Select all to send a global announcement.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                  {roles.map((role) => (
                    <FormField
                      key={role}
                      control={form.control}
                      name="targetRoles"
                      render={({ field }) => {
                        return (
                          <FormItem
                            key={role}
                            className="flex flex-row items-start space-x-3 space-y-0"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(role)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, role])
                                    : field.onChange(
                                        field.value?.filter(
                                          (value) => value !== role
                                        )
                                      )
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal capitalize">
                              {role.replace('_', ' ')}
                            </FormLabel>
                          </FormItem>
                        )
                      }}
                    />
                  ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
             <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
              Publish Announcement
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
