"use client";

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, addDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { Facility, Rental } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Wrench, PackagePlus, PackageCheck, AlertCircle } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Image from 'next/image';
import { format } from 'date-fns';

export function FacilityRental() {
    const { member, loading: authLoading } = useAuth();
    const { toast } = useToast();
    const [availableFacilities, setAvailableFacilities] = useState<Facility[]>([]);
    const [myRentals, setMyRentals] = useState<Rental[]>([]);
    const [loading, setLoading] = useState(true);

    const hall = "Hall 12";

    useEffect(() => {
        if (!member) {
            setLoading(false);
            return;
        }
        setLoading(true);

        const facilitiesQuery = query(collection(db, 'facilities'), where('hall', '==', hall), where('status', '==', 'Available'));
        const rentalsQuery = query(collection(db, 'rentals'), where('studentId', '==', member.uid), where('status', '==', 'Active'));

        const unsubFacilities = onSnapshot(facilitiesQuery, snapshot => {
            const facilitiesData: Facility[] = [];
            snapshot.forEach(doc => facilitiesData.push({ id: doc.id, ...doc.data() } as Facility));
            setAvailableFacilities(facilitiesData);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching facilities: ", error);
            setLoading(false);
        });

        const unsubRentals = onSnapshot(rentalsQuery, snapshot => {
            const rentalsData: Rental[] = [];
            snapshot.forEach(doc => rentalsData.push({ id: doc.id, ...doc.data() } as Rental));
            setMyRentals(rentalsData);
        }, (error) => {
            console.error("Error fetching rentals: ", error);
        });

        return () => {
            unsubFacilities();
            unsubRentals();
        };
    }, [hall, member]);

    const handleRent = async (facility: Facility) => {
        if (!member || !hall) return;
        
        try {
            // Mark facility as 'In Use'
            await updateDoc(doc(db, 'facilities', facility.id), { status: 'In Use' });
            
            // Create new rental record
            await addDoc(collection(db, 'rentals'), {
                facilityId: facility.id,
                facilityName: facility.name,
                studentId: member.uid,
                studentName: member.name,
                hall: hall,
                rentalDate: serverTimestamp(),
                returnDate: null,
                status: 'Active',
            } as Omit<Rental, 'id'>);

            toast({ title: 'Success!', description: `${facility.name} has been rented successfully.` });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Rental Failed', description: 'Could not rent the facility. Please try again.' });
            // Revert status if rental creation fails
            await updateDoc(doc(db, 'facilities', facility.id), { status: 'Available' });
        }
    };
    
    const handleReturn = async (rental: Rental) => {
        if (!member) return;
        
        try {
            // Mark facility as 'Available'
            await updateDoc(doc(db, 'facilities', rental.facilityId), { status: 'Available' });
            
            // Update rental record
            await updateDoc(doc(db, 'rentals', rental.id), { 
                status: 'Returned',
                returnDate: serverTimestamp() 
            });

            toast({ title: 'Success!', description: `${rental.facilityName} has been returned.` });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Return Failed', description: 'Could not return the facility. Please contact HEC.' });
             // Revert status if rental creation fails
            await updateDoc(doc(db, 'facilities', rental.facilityId), { status: 'In Use' });
        }
    };

    if (authLoading || loading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }
    
    return (
        <div className="grid md:grid-cols-2 gap-8 items-start">
            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle>Available Facilities in {hall}</CardTitle>
                    <CardDescription>Browse and rent available facilities in your hall.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {availableFacilities.map(facility => (
                            <AccordionItem value={facility.id} key={facility.id}>
                                <AccordionTrigger>{facility.name} <Badge className="ml-auto mr-4">{facility.category}</Badge></AccordionTrigger>
                                <AccordionContent>
                                    <div className="flex flex-col sm:flex-row gap-4">
                                        {facility.imageUrl && (
                                            <div className="relative w-full sm:w-1/3 h-32 rounded-md overflow-hidden">
                                                <Image src={facility.imageUrl} alt={facility.name} layout="fill" objectFit="cover" />
                                            </div>
                                        )}
                                        <div className="flex-1 space-y-3">
                                            <p className="text-sm text-muted-foreground">{facility.description || "No description provided."}</p>
                                            <Button onClick={() => handleRent(facility)} size="sm">
                                                <PackagePlus className="mr-2" /> Rent Now
                                            </Button>
                                        </div>
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                     {availableFacilities.length === 0 && <p className="text-center text-muted-foreground py-10">No facilities are currently available for rent.</p>}
                </CardContent>
            </Card>
            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle>My Rented Items</CardTitle>
                    <CardDescription>Items you have currently rented.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                        {myRentals.map(rental => (
                            <div key={rental.id} className="p-4 border rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-semibold">{rental.facilityName}</p>
                                    <p className="text-sm text-muted-foreground">
                                        Rented on: {rental.rentalDate ? format(rental.rentalDate.toDate(), 'PPP') : 'N/A'}
                                    </p>
                                </div>
                                <Button onClick={() => handleReturn(rental)} variant="outline" size="sm">
                                    <PackageCheck className="mr-2" /> Return Item
                                </Button>
                            </div>
                        ))}
                        {myRentals.length === 0 && <p className="text-center text-muted-foreground py-10">You have no active rentals.</p>}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
