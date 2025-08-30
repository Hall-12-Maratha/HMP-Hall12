
"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Loader2, ShoppingBasket, Clock, AlertCircle } from 'lucide-react';
import { ExtraItem } from '@/types';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface ExtrasViewProps {
  hall: string | undefined;
}

export function ExtrasView({ hall }: ExtrasViewProps) {
  const [dailyExtras, setDailyExtras] = useState<ExtraItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hall) {
      setLoading(false);
      return;
    }
    setLoading(true);
    
    const q = query(
      collection(db, 'daily_extras'),
      where('hall', '==', hall)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const items: ExtraItem[] = [];
      snapshot.forEach(doc => {
          const data = doc.data();
          const itemDate = (data.date as Timestamp).toDate();
          itemDate.setHours(0,0,0,0);

          if (itemDate.getTime() === today.getTime()) {
            items.push({ id: doc.id, ...data } as ExtraItem)
          }
      });
      setDailyExtras(items);
      setLoading(false);
    }, (error) => {
        console.error("Failed to fetch extras:", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [hall]);
  
  if (loading) {
    return (
      <Card className="shadow-lg">
        <CardContent className="flex justify-center items-center h-48">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-green-500/10 rounded-full">
            <ShoppingBasket className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <CardTitle>Today's Extra Items for {hall}</CardTitle>
            <CardDescription>Read-only view of items set by the Mess Manager.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {dailyExtras.map(item => (
            <div key={item.id} className="flex justify-between items-center p-3 border rounded-lg bg-muted/20">
              <div className="space-y-1">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-muted-foreground">
                  <Clock className="inline-block mr-1 h-4 w-4" />{item.availableFrom} - {item.availableTo}
                </p>
                <Badge variant={item.finished ? "destructive" : "default"}>
                  {item.finished ? "Finished" : "Available"}
                </Badge>
              </div>
              <div className="text-right">
                <p className="font-bold text-lg text-primary">₹{item.price.toFixed(2)}</p>
              </div>
            </div>
          ))}
          {dailyExtras.length === 0 && <p className="text-center text-muted-foreground py-10">No extra items added for today.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
