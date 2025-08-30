
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { collection, query, onSnapshot, orderBy } from "firebase/firestore";
import { useAuth } from "@/hooks/useAuth";
import { db } from "@/lib/firebase";
import { Member } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, Users, UserCircle, Utensils, Megaphone } from "lucide-react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { ComplaintManagement } from "@/components/dashboard/ComplaintManagement";
import { UserManagementTable } from "@/components/dashboard/UserManagementTable";
import { ProfileSettings } from "@/components/student/ProfileSettings";
import { AdminAnnouncements } from "@/components/dashboard/AdminAnnouncements";
import { AnnouncementsViewer } from "@/components/dashboard/AnnouncementsViewer";
import { MessMenuView } from "@/components/dashboard/MessMenuView";
import { ResponsiveTabsNav } from "@/components/ResponsiveTabsNav";

export default function AdminDashboard() {
  const { member, loading: authLoading } = useAuth();
  const router = useRouter();
  const [allUsers, setAllUsers] = useState<Member[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [activeTab, setActiveTab] = useState("user_management");

  useEffect(() => {
    if (!authLoading) {
      if (!member || member.role !== "admin" || !member.verified) {
        router.replace("/signup");
      }
    }
  }, [member, authLoading, router]);

  useEffect(() => {
    if (member?.role === 'admin') {
      const q = query(collection(db, "members"), orderBy("createdAt", "desc"));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const users: Member[] = [];
        querySnapshot.forEach((doc) => {
          users.push({ uid: doc.id, ...doc.data() } as Member);
        });
        setAllUsers(users);
        setLoadingUsers(false);
      }, (error) => {
        console.error("Error fetching users: ", error);
        setLoadingUsers(false);
      });

      return () => unsubscribe();
    }
  }, [member]);

  const dashboardTabs = [
    { value: "profile", label: "Profile", icon: <UserCircle className="mr-2" /> },
    { value: "user_management", label: "User Management", icon: <Users className="mr-2" /> },
    { value: "menu", label: "Menu", icon: <Utensils className="mr-2" /> },
    { value: "complaints", label: "Complaints", icon: <Shield className="mr-2" /> },
    { value: "announcements", label: "Announcements", icon: <Megaphone className="mr-2" /> },
  ];

  if (authLoading || !member) {
    return (
        <div className="p-4 md:p-8">
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground mb-8">Loading...</p>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="p-4 md:p-8">
        
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2 text-primary">Admin Dashboard</h1>
        <p className="text-md md:text-lg text-muted-foreground mb-8">
          Welcome, {member?.name}. Manage the Hall 12 HMP system from here.
        </p>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <ResponsiveTabsNav 
              tabs={dashboardTabs}
              defaultValue="user_management"
              onTabChange={setActiveTab}
              className="mb-8"
            />
          
          <TabsContent value="profile">
            <ProfileSettings />
          </TabsContent>
          <TabsContent value="user_management">
            <UserManagementTable users={allUsers} loading={loadingUsers} />
          </TabsContent>
           <TabsContent value="menu">
            <MessMenuView hall="Hall 12" />
          </TabsContent>
          <TabsContent value="complaints">
            <ComplaintManagement />
          </TabsContent>
          <TabsContent value="announcements">
            <div className="grid md:grid-cols-2 gap-8 items-start">
              <AdminAnnouncements />
              <AnnouncementsViewer />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
