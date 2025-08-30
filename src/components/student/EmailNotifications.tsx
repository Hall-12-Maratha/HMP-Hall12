"use client";

import { useState, useEffect } from 'react';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Bell, Loader2 } from 'lucide-react';

export function EmailNotifications() {
  const { member, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isEnabled, setIsEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (member) {
      setIsEnabled(!!member.emailNotifications);
      setLoading(false);
    }
  }, [member]);

  const handleToggle = async (checked: boolean) => {
    if (!member) return;
    setLoading(true);
    setIsEnabled(checked);
    const userRef = doc(db, 'members', member.uid);
    try {
      await updateDoc(userRef, { emailNotifications: checked });
      toast({
        title: 'Settings Updated',
        description: `Email notifications have been ${checked ? 'enabled' : 'disabled'}.`,
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Could not update your notification settings.',
      });
      setIsEnabled(!checked); // Revert on failure
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
            <div className="p-3 bg-accent/10 rounded-full">
                <Bell className="w-6 h-6 text-accent" />
            </div>
            <div>
                <CardTitle>Email Notifications</CardTitle>
                <CardDescription>Manage your IITK email alert preferences.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        {authLoading || loading ? (
             <div className="flex justify-center items-center h-24">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
             </div>
        ) : (
            <div className="flex items-center space-x-4 rounded-lg border p-4">
                <div className="flex-1 space-y-1">
                    <Label htmlFor="notifications-switch" className="text-base">
                        Receive Email Alerts
                    </Label>
                    <p className="text-sm text-muted-foreground">
                        Opt-in to get important updates, announcements, and billing reminders for IITK via email.
                    </p>
                </div>
                <Switch
                    id="notifications-switch"
                    checked={isEnabled}
                    onCheckedChange={handleToggle}
                    disabled={loading}
                />
            </div>
        )}
      </CardContent>
    </Card>
  );
}
