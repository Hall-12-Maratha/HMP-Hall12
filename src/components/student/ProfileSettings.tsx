"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, UserCircle, Save, Lock, Home } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const profileFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email(),
  rollNumber: z.string().optional(),
  mobileNumber: z.string().optional(),
  photoUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  hall: z.string().optional(),
});

const getGoogleDriveImageUrl = (url: string | undefined): string => {
  if (!url) return "";
  const match = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match) {
    const fileId = match[1];
    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }
  return url;
};

export function ProfileSettings() {
  const { member, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  const form = useForm<z.infer<typeof profileFormSchema>>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      email: "",
      rollNumber: "",
      mobileNumber: "",
      photoUrl: "",
      hall: "Hall 12",
    },
  });

  const photoUrl = form.watch("photoUrl");
  const processedPhotoUrl = getGoogleDriveImageUrl(photoUrl);

  useEffect(() => {
    if (member) {
      form.reset({
        name: member.name || "",
        email: member.email || "",
        rollNumber: member.rollNumber || "",
        mobileNumber: member.mobileNumber || "",
        photoUrl: member.photoUrl || "",
        hall: member.hall || "Hall 12",
      });
      setIsLocked(!!member.profileLocked);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [member]);

  async function onSubmit(values: z.infer<typeof profileFormSchema>) {
    if (!member) return;
    setIsSubmitting(true);
    try {
      const userRef = doc(db, "members", member.uid);
      await updateDoc(userRef, {
        name: values.name,
        rollNumber: values.rollNumber,
        mobileNumber: values.mobileNumber,
        photoUrl: values.photoUrl,
        hall: "Hall 12",
        profileLocked: true, // Lock profile after first save
      });
      toast({
        title: "Profile Updated",
        description: "Your profile information has been saved successfully.",
      });
      setIsLocked(true); // Visually lock the form
    } catch (error) {
      console.error("Profile update failed:", error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not update your profile. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (authLoading) {
    return <div className="flex justify-center items-center h-48">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
           </div>
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-primary/10 rounded-full">
            <UserCircle className="w-6 h-6 text-primary" />
          </div>
          <div>
            <CardTitle>Profile Settings</CardTitle>
            <CardDescription>Update your personal information for your Hall 12 account.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
            <Avatar className="h-24 w-24">
                <AvatarImage src={processedPhotoUrl} alt={member?.name} />
                <AvatarFallback>{member?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 w-full">
                <Alert>
                  <AlertTitle>Image Upload Note</AlertTitle>
                  <AlertDescription>
                    To update your photo, paste a public URL to an image. For Google Drive, ensure the file is shared with "Anyone with the link".
                  </AlertDescription>
                </Alert>
            </div>
        </div>
        {isLocked && (
            <Alert variant="destructive" className="mb-6">
                <Lock className="h-4 w-4" />
                <AlertTitle>Profile Locked</AlertTitle>
                <AlertDescription>
                   Your profile is locked. Please contact an administrator if you need to make changes.
                </AlertDescription>
            </Alert>
        )}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <fieldset disabled={isSubmitting || isLocked} className="space-y-6">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                                <Input placeholder="Your full name" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Email Address</FormLabel>
                            <FormControl>
                                <Input placeholder="your@email.com" {...field} disabled />
                            </FormControl>
                            <FormDescription>
                                Email cannot be changed.
                            </FormDescription>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="rollNumber"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Roll Number</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., 21BCE0001" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    <FormField
                        control={form.control}
                        name="mobileNumber"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Mobile Number</FormLabel>
                            <FormControl>
                                <Input placeholder="Your 10-digit mobile number" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                     <FormField
                        control={form.control}
                        name="hall"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Hall of Residence</FormLabel>
                                <FormControl>
                                  <Input {...field} disabled />
                                </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                    control={form.control}
                    name="photoUrl"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Photo URL</FormLabel>
                        <FormControl>
                            <Input placeholder="https://drive.google.com/file/d/.../view?usp=sharing" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <Button type="submit" disabled={isSubmitting || isLocked}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (isLocked ? <Lock className="mr-2" /> :<Save className="mr-2" />)}
                {isSubmitting ? 'Saving...' : (isLocked ? 'Profile Locked' : 'Save Changes')}
                </Button>
            </fieldset>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
