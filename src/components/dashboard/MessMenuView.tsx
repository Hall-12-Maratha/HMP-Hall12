"use client";

import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Utensils, Loader2, AlertCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const initialMenu = { breakfast: '', lunch: '', dinner: '' };
const initialWeeklyMenu = daysOfWeek.reduce((acc, day) => {
  acc[day] = { ...initialMenu };
  return acc;
}, {} as Record<string, typeof initialMenu>);

type WeeklyMenu = typeof initialWeeklyMenu;

interface MessMenuViewProps {
  hall: string | undefined;
}

export function MessMenuView({ hall }: MessMenuViewProps) {
  const [weeklyMenu, setWeeklyMenu] = useState<WeeklyMenu>(initialWeeklyMenu);
  const [loading, setLoading] = useState(true);
  const [menuExists, setMenuExists] = useState(false);

  useEffect(() => {
    const fetchMenu = async () => {
      if (!hall) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const menuRef = doc(db, 'menus', hall);
      const docSnap = await getDoc(menuRef);
      if (docSnap.exists()) {
        setWeeklyMenu(docSnap.data() as WeeklyMenu);
        setMenuExists(true);
      } else {
        setMenuExists(false);
      }
      setLoading(false);
    };
    fetchMenu();
  }, [hall]);

  if (loading) {
    return (
        <Card className="shadow-lg">
            <CardContent className="flex justify-center items-center h-48">
                 <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </CardContent>
        </Card>
    )
  }

  if (!hall) {
     return (
        <Card className="shadow-lg">
            <CardHeader>
                <CardTitle>Mess Menu</CardTitle>
            </CardHeader>
            <CardContent>
                 <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Not Assigned to a Hall</AlertTitle>
                    <AlertDescription>
                        You cannot view a menu because you are not assigned to a hall. Please contact an admin.
                    </AlertDescription>
                </Alert>
            </CardContent>
        </Card>
    )
  }
  
  if (!menuExists) {
      return (
        <Card className="shadow-lg">
            <CardHeader>
                <CardTitle>Mess Menu for {hall}</CardTitle>
            </CardHeader>
            <CardContent>
                 <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Menu Not Available</AlertTitle>
                    <AlertDescription>
                        The mess menu for {hall} has not been set by the mess manager yet.
                    </AlertDescription>
                </Alert>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-accent/10 rounded-full">
            <Utensils className="w-6 h-6 text-accent" />
          </div>
          <div>
            <CardTitle>Weekly Mess Menu for {hall}</CardTitle>
            <CardDescription>This is a read-only view of the menu set by the Mess Manager.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
          <Tabs defaultValue="Monday" className="w-full">
            <TabsList className="grid w-full grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {daysOfWeek.map(day => <TabsTrigger key={day} value={day}>{day}</TabsTrigger>)}
            </TabsList>
            {daysOfWeek.map(day => (
              <TabsContent key={day} value={day}>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='w-[150px] font-semibold'>Meal</TableHead>
                      <TableHead className='font-semibold'>Menu Items</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className='font-medium'>Breakfast</TableCell>
                      <TableCell>
                        <p>{weeklyMenu[day].breakfast || "-"}</p>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className='font-medium'>Lunch</TableCell>
                      <TableCell>
                        <p>{weeklyMenu[day].lunch || "-"}</p>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className='font-medium'>Dinner</TableCell>
                      <TableCell>
                        <p>{weeklyMenu[day].dinner || "-"}</p>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TabsContent>
            ))}
          </Tabs>
      </CardContent>
    </Card>
  );
}
