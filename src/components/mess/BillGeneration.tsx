"use client";

import { useState } from 'react';
import { DateRange } from 'react-day-picker';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, FileDown, AlertCircle } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function BillGeneration() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  const handleExport = () => {
    // This is a placeholder for the actual export functionality
    // which would typically be handled by a backend service or cloud function.
    alert('Export functionality is not implemented yet. This would trigger a download of the Excel sheet.');
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>Mess Bill Generation Tool</CardTitle>
        <CardDescription>Generate and export student-wise mess bills for a selected date range.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-2">Select Date Range</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant={"outline"}
                className={cn(
                  "w-[300px] justify-start text-left font-normal",
                  !dateRange && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateRange?.from ? (
                  dateRange.to ? (
                    <>
                      {format(dateRange.from, "LLL dd, y")} -{" "}
                      {format(dateRange.to, "LLL dd, y")}
                    </>
                  ) : (
                    format(dateRange.from, "LLL dd, y")
                  )
                ) : (
                  <span>Pick a date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateRange?.from}
                selected={dateRange}
                onSelect={setDateRange}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>
        
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Developer Note</AlertTitle>
          <AlertDescription>
            The export functionality requires a backend service (like a Firebase Cloud Function) to generate the Excel file. Clicking the button below is a placeholder.
          </AlertDescription>
        </Alert>

      </CardContent>
      <CardFooter>
        <Button onClick={handleExport} disabled={!dateRange}>
          <FileDown className="mr-2" />
          Export Bills to Excel
        </Button>
      </CardFooter>
    </Card>
  );
}
