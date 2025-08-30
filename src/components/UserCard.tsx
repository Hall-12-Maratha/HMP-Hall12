"use client";

import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Member, UserRole } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { summarizeUserProfile } from "@/ai/flows/summarize-user-profiles";
import { Loader2, Sparkles, UserCheck } from "lucide-react";
import { Badge } from "./ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { formatDistanceToNow } from "date-fns";


interface UserCardProps {
  user: Member;
  onUserUpdate: (uid: string) => void;
}

// This component is not currently in use, it has been replaced by UserManagementTable.
export function UserCard({ user, onUserUpdate }: UserCardProps) {
  const [role, setRole] = useState<UserRole>("student");
  const [isUpdating, setIsUpdating] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const { toast } = useToast();

  const handleApprove = async () => {
    setIsUpdating(true);
    try {
      const userRef = doc(db, "members", user.uid);
      await updateDoc(userRef, {
        verified: true,
        role: role,
      });
      toast({
        title: "User Approved",
        description: `${user.name} has been verified and assigned the role of ${role}.`,
      });
      onUserUpdate(user.uid);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to approve user.",
      });
    } finally {
      setIsUpdating(false);
    }
  };
  
  const handleGetSummary = async () => {
    setIsSummarizing(true);
    setSummary(null);
    try {
      const result = await summarizeUserProfile({
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt.toDate().toISOString(),
      });
      setSummary(result.summary);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "AI Summary Failed",
        description: "Could not generate a summary for this user.",
      });
    } finally {
      setIsSummarizing(false);
    }
  };


  return (
    <Card className="shadow-lg transition-all hover:shadow-xl">
      <CardHeader>
        <CardTitle>{user.name}</CardTitle>
        <CardDescription>{user.email}</CardDescription>
        <Badge variant="outline" className="w-fit">
          Joined {formatDistanceToNow(user.createdAt.toDate(), { addSuffix: true })}
        </Badge>
      </CardHeader>
      <CardContent>
        <Collapsible>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" onClick={handleGetSummary} disabled={isSummarizing} className="mb-4">
              {isSummarizing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              {isSummarizing ? 'Generating...' : (summary ? 'Show/Hide AI Summary' : 'Generate AI Summary')}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            {summary && (
              <div className="p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground italic">
                {summary}
              </div>
            )}
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
      <CardFooter className="flex justify-between items-center bg-muted/30 p-4 rounded-b-lg">
        <Select onValueChange={(value: UserRole) => setRole(value)} defaultValue="student">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Assign Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="student">Student</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="hec">HEC</SelectItem>
            <SelectItem value="mess_manager">Mess Manager</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={handleApprove} disabled={isUpdating}>
          {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserCheck className="mr-2 h-4 w-4" /> }
          Approve
        </Button>
      </CardFooter>
    </Card>
  );
}
