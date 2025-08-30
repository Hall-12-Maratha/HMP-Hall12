"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, Query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { Announcement } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Loader2, Bell } from 'lucide-react';
import { format } from 'date-fns';
import { Badge } from '../ui/badge';

export function AnnouncementsViewer() {
    const { member } = useAuth();
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!member) {
            setLoading(false);
            return;
        }

        setLoading(true);
        const allAnnouncements: Record<string, Announcement> = {};

        const queries: Query[] = [
            query(collection(db, 'announcements'), where('targetScope', '==', 'global')),
            query(collection(db, 'announcements'), where('targetRoles', 'array-contains', member.role))
        ];

        if (member.hall) {
            queries.push(query(collection(db, 'announcements'), where('targetHall', '==', member.hall)));
        }

        let activeListeners = queries.length;

        const processSnapshot = (snapshot: any) => {
            snapshot.forEach((doc: any) => {
                allAnnouncements[doc.id] = { id: doc.id, ...doc.data() } as Announcement;
            });
            
            const sortedAnnouncements = Object.values(allAnnouncements)
                .sort((a, b) => (b.createdAt?.toDate().getTime() || 0) - (a.createdAt?.toDate().getTime() || 0));
            
            setAnnouncements(sortedAnnouncements);
        };

        const errorCallback = (error: Error) => {
            console.error("Error fetching announcements: ", error);
            activeListeners--;
            if (activeListeners === 0) {
                setLoading(false);
            }
        };

        const completeCallback = (snapshot: any) => {
            processSnapshot(snapshot);
            activeListeners--;
            if (activeListeners === 0) {
                setLoading(false);
            }
        };
        
        const unsubscribes = queries.map(q => onSnapshot(q, (snapshot) => {
            processSnapshot(snapshot);
             // We can't know when all listeners have fired once, so we'll just update on each snapshot
             // and set a timeout to turn off the loader.
            const timer = setTimeout(() => setLoading(false), 1500);
            return () => clearTimeout(timer);
        }, errorCallback));


        return () => unsubscribes.forEach(unsub => unsub());
    }, [member]);

    const getAuthorVariant = (role: string) => {
        switch (role) {
            case 'admin': return 'destructive';
            case 'hec': return 'secondary';
            case 'mess_manager': return 'outline';
            default: return 'default';
        }
    }

    return (
        <Card className="shadow-lg">
            <CardHeader>
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-amber-500/10 rounded-full">
                        <Bell className="w-6 h-6 text-amber-500" />
                    </div>
                    <div>
                        <CardTitle>Announcements</CardTitle>
                        <CardDescription>Latest updates and announcements.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="flex justify-center items-center h-48">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : (
                    <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                        {announcements.map(ann => (
                            <div key={ann.id} className="p-4 border rounded-lg bg-muted/30">
                                <p className="font-bold text-lg mb-1">{ann.title}</p>
                                <p className="text-sm text-muted-foreground mb-3">{ann.content}</p>
                                <div className="flex justify-between items-center text-xs text-muted-foreground">
                                    <Badge variant={getAuthorVariant(ann.authorRole)}>{ann.authorName}</Badge>
                                    <span>{ann.createdAt ? format(ann.createdAt.toDate(), 'PPP p') : ''}</span>
                                </div>
                            </div>
                        ))}
                        {announcements.length === 0 && (
                            <p className="text-center text-muted-foreground py-10">No announcements for you right now.</p>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
