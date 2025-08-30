
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MailCheck, AlertCircle } from "lucide-react";
import { ProfileSettings } from "@/components/student/ProfileSettings";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function PendingVerificationPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 md:p-8">
      <div className="w-full max-w-4xl">
         
        <Card className="w-full text-center shadow-2xl mb-8">
          <CardHeader>
            <div className="flex justify-center mb-4">
               <MailCheck className="w-16 h-16 text-accent" />
            </div>
            <CardTitle className="text-2xl">Verification Pending</CardTitle>
            <CardDescription>
              Your account has been created. Please complete your profile below.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Action Required!</AlertTitle>
                <AlertDescription>
                  An administrator needs to verify your account before you can access your dashboard. 
                  Please fill out all the fields in your profile to expedite the process. 
                  Admins can see when your profile is complete.
                </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <ProfileSettings />

      </div>
    </div>
  );
}
