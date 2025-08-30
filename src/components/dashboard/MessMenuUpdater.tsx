"use client";

import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Utensils, Save, Loader2, AlertCircle } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const initialMenu = { breakfast: '', lunch: '', dinner: '' };
const initialWeeklyMenu = daysOfWeek.reduce((acc, day) => {
  acc[day] = { ...initialMenu };
  return acc;
}, {} as Record<string, typeof initialMenu>);

type WeeklyMenu = typeof initialWeeklyMenu;

export function MessMenuUpdater() {
  const [weeklyMenu, setWeeklyMenu] = useState<WeeklyMenu>(initialWeeklyMenu);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const hall = "Hall 12";

  useEffect(() => {
    const fetchMenu = async () => {
      setLoading(true);
      const menuRef = doc(db, 'menus', hall);
      const docSnap = await getDoc(menuRef);
      if (docSnap.exists()) {
        setWeeklyMenu(docSnap.data() as WeeklyMenu);
      }
      setLoading(false);
    };
    fetchMenu();
  }, [hall]);

  const handleMenuChange = (day: string, meal: 'breakfast' | 'lunch' | 'dinner', value: string) => {
    setWeeklyMenu(prev => ({
      ...prev,
      [day]: { ...prev[day], [meal]: value }
    }));
  };

  const handleSaveMenu = async () => {
    setSaving(true);
    try {
      const menuRef = doc(db, 'menus', hall);
      await setDoc(menuRef, weeklyMenu);
      toast({
        title: 'Menu Saved!',
        description: `The weekly mess menu for ${hall} has been updated successfully.`,
      });
    } catch (error) {
      console.error("Error saving menu: ", error);
      toast({
        variant: 'destructive',
        title: 'Save Failed',
        description: 'Could not save the menu. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-accent/10 rounded-full">
            <Utensils className="w-6 h-6 text-accent" />
          </div>
          <div>
            <CardTitle>Menu Updater for {hall}</CardTitle>
            <CardDescription>Update the mess menu for each day of the week.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Tabs defaultValue="Monday" className="w-full">
            <TabsList className="grid w-full grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {daysOfWeek.map(day => <TabsTrigger key={day} value={day}>{day}</TabsTrigger>)}
            </TabsList>
            {daysOfWeek.map(day => (
              <TabsContent key={day} value={day}>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='w-[150px]'>Meal</TableHead>
                      <TableHead>Menu Items</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className='font-medium'>Breakfast</TableCell>
                      <TableCell>
                        <Input value={weeklyMenu[day].breakfast} onChange={(e) => handleMenuChange(day, 'breakfast', e.target.value)} />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className='font-medium'>Lunch</TableCell>
                      <TableCell>
                        <Input value={weeklyMenu[day].lunch} onChange={(e) => handleMenuChange(day, 'lunch', e.target.value)} />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className='font-medium'>Dinner</TableCell>
                      <TableCell>
                        <Input value={weeklyMenu[day].dinner} onChange={(e) => handleMenuChange(day, 'dinner', e.target.value)} />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={handleSaveMenu} disabled={saving || loading}>
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          {saving ? 'Saving...' : `Save Menu for ${hall}`}
        </Button>
      </CardFooter>
    </Card>
  );
}
