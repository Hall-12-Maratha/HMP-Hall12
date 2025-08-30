
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Receipt, Bell, Shield, UserCircle, Utensils, CalendarDays, ShoppingBasket, Wrench } from "lucide-react";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { MessBillSummary } from "@/components/student/MessBillSummary";
import { StudentComplaints } from "@/components/student/StudentComplaints";
import { ProfileSettings } from "@/components/student/ProfileSettings";
import { MessMenuView } from "@/components/dashboard/MessMenuView";
import { ExtrasView } from "@/components/dashboard/ExtrasView";
import { FacilityRental } from "@/components/student/FacilityRental";
import { AnnouncementsViewer } from "@/components/dashboard/AnnouncementsViewer";
import { ResponsiveTabsNav } from "@/components/ResponsiveTabsNav";

export default function StudentDashboard() {
  const { member, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("mess_bill");
  const [activeMenuTab, setActiveMenuTab] = useState("menu_management");

  useEffect(() => {
    if (!loading) {
        if (!member || member.role !== "student" || !member.verified) {
            router.replace("/login");
        }
    }
  }, [member, loading, router]);

  const dashboardTabs = [
    { value: "profile", label: "Profile", icon: <UserCircle className="mr-2" /> },
    { value: "menu", label: "Menu", icon: <Utensils className="mr-2" /> },
    { value: "facilities", label: "Facilities", icon: <Wrench className="mr-2" /> },
    { value: "mess_bill", label: "Mess Bill", icon: <Receipt className="mr-2" /> },
    { value: "complaints", label: "Complaints", icon: <Shield className="mr-2" /> },
    { value: "announcements", label: "Announcements", icon: <Bell className="mr-2" /> },
  ];

  const menuTabs = [
    { value: "menu_management", label: "Menu", icon: <CalendarDays className="mr-2" /> },
    { value: "extras_view", label: "Extras", icon: <ShoppingBasket className="mr-2" /> },
  ];

  if (loading || !member) {
    return (
      <div className="p-4 md:p-8">
        <h1 className="text-3xl font-bold mb-2">Student Dashboard</h1>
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
    <main className="min-h-screen bg-background p-4 md:p-8">
      
       <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
            <div className="p-3 bg-primary/10 rounded-full">
                <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-primary">Student Dashboard</h1>
              <p className="text-md md:text-lg text-muted-foreground">Welcome, {member.name}!</p>
            </div>
        </div>
        <p className="text-muted-foreground mb-8">This is your personal hub for Hall 12. Use the tabs below to manage your activities.</p>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <ResponsiveTabsNav
          tabs={dashboardTabs}
          defaultValue="mess_bill"
          onTabChange={setActiveTab}
          className="mb-8"
        />
        
        <TabsContent value="profile">
          <ProfileSettings />
        </TabsContent>
         <TabsContent value="menu">
           <Tabs value={activeMenuTab} onValueChange={setActiveMenuTab} className="w-full">
             <ResponsiveTabsNav
                tabs={menuTabs}
                defaultValue="menu_management"
                onTabChange={setActiveMenuTab}
                className="mb-8"
              />
            <TabsContent value="menu_management">
              <MessMenuView hall={member.hall} />
            </TabsContent>
            <TabsContent value="extras_view">
              <ExtrasView hall={member.hall} />
            </TabsContent>
          </Tabs>
        </TabsContent>
        <TabsContent value="facilities">
          <FacilityRental />
        </TabsContent>
        <TabsContent value="mess_bill">
          <MessBillSummary />
        </TabsContent>
        <TabsContent value="complaints">
          <StudentComplaints />
        </TabsContent>
        <TabsContent value="announcements">
          <AnnouncementsViewer />
        </TabsContent>
      </Tabs>
    </main>
  );
}
