"use client";

import { useState } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Newspaper, Send, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

export function WebsiteUpdates() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('News');
  const [publishing, setPublishing] = useState(false);
  const { toast } = useToast();
  const { member } = useAuth();

  const handlePublish = async () => {
    if (!title || !content || !category) {
      toast({
        variant: 'destructive',
        title: 'Missing Fields',
        description: 'Please fill out all fields before publishing.',
      });
      return;
    }
    setPublishing(true);
    try {
      await addDoc(collection(db, 'posts'), {
        title,
        content,
        category,
        author: member?.name || 'HEC/Admin',
        createdAt: serverTimestamp(),
      });
      toast({
        title: 'Post Published!',
        description: 'The new post has been published to the IITK website.',
      });
      setTitle('');
      setContent('');
      setCategory('News');
    } catch (error) {
      console.error('Error publishing post: ', error);
      toast({
        variant: 'destructive',
        title: 'Publishing Failed',
        description: 'Could not publish the post. Please try again.',
      });
    } finally {
      setPublishing(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-500/10 rounded-full">
            <Newspaper className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <CardTitle>Website Content Updates</CardTitle>
            <CardDescription>Update news, events, and announcements on the public IITK website.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select onValueChange={setCategory} value={category}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="News">News</SelectItem>
              <SelectItem value="Events">Events</SelectItem>
              <SelectItem value="Announcements">Announcements</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" placeholder="Enter the title for the post" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="content">Content</Label>
          <Textarea id="content" placeholder="Enter the main content for the post" value={content} onChange={(e) => setContent(e.target.value)} rows={6} />
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handlePublish} disabled={publishing}>
          {publishing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
          {publishing ? 'Publishing...' : 'Publish to Website'}
        </Button>
      </CardFooter>
    </Card>
  );
}
