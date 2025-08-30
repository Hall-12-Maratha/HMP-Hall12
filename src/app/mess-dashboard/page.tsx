
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { UtensilsCrossed, UserSearch, PlusCircle, CalendarDays, FileDown, UserCircle, Shield, Utensils, Bell } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { StudentLookup } from "@/components/mess/StudentLookup";
import { ExtraBooking } from "@/components/mess/ExtraBooking";
import { BillGeneration } from "@/components/mess/BillGeneration";
import { ProfileSettings } from "@/components/student/ProfileSettings";
import { MenuAndExtrasManagement } from "@/components/dashboard/MenuAndExtrasManagement";
import { HallAnnouncements } from "@/components/dashboard/HallAnnouncements";
import { AnnouncementsViewer } from "@/components/dashboard/AnnouncementsViewer";
import { ResponsiveTabsNav } from "@/components/ResponsiveTabsNav";

export default function MessDashboard() {
  const { member, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("menu");
  const [activeMenuTab, setActiveMenuTab] = useState("student_lookup");

  useEffect(() => {
    if (!loading && (!member || member.role !== "mess_manager" || !member.verified)) {
      router.replace("/signup");
    }
  }, [member, loading, router]);

  const dashboardTabs = [
    { value: "profile", label: "Profile", icon: <UserCircle className="mr-2" /> },
    { value: "menu", label: "Menu", icon: <Utensils className="mr-2" /> },
    { value: "announcements", label: "Announcements", icon: <Bell className="mr-2" /> },
    { value: "bill_generation", label: "Bill Generation", icon: <FileDown className="mr-2" /> },
  ];

  const menuTabs = [
    { value: "student_lookup", label: "Student Lookup", icon: <UserSearch className="mr-2" /> },
    { value: "extra_booking", label: "Extra Booking", icon: <PlusCircle className="mr-2" /> },
    { value: "menu_management", label: "Menu Management", icon: <CalendarDays className="mr-2" /> },
  ];

  if (loading || !member) {
    return (
        <div className="flex items-center justify-center min-h-screen p-4">
            <Skeleton className="h-full w-full"/>
        </div>
    );
  }

  return (
    <main className="min-h-screen bg-background p-4 md:p-8">
      
       <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-4">
            <div className="p-3 bg-primary/10 rounded-full">
                <UtensilsCrossed className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-primary">Hall 12 Mess Manager Dashboard</h1>
              <p className="text-md md:text-lg text-muted-foreground">Welcome, {member.name}!</p>
            </div>
        </div>
        <p className="text-muted-foreground mb-8">This is the Hall 12 mess management portal. Use the tabs below to manage mess activities.</p>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <ResponsiveTabsNav
          tabs={dashboardTabs}
          defaultValue="menu"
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
                defaultValue="student_lookup"
                onTabChange={setActiveMenuTab}
                className="mb-8"
              />
              <TabsContent value="student_lookup">
                <StudentLookup />
              </TabsContent>
              <TabsContent value="extra_booking">
                <ExtraBooking />
              </TabsContent>
              <TabsContent value="menu_management">
                <MenuAndExtrasManagement />
              </TabsContent>
            </Tabs>
        </TabsContent>
         <TabsContent value="announcements">
            <div className="grid md:grid-cols-2 gap-8 items-start">
              <HallAnnouncements />
              <AnnouncementsViewer />
            </div>
          </TabsContent>
        <TabsContent value="bill_generation">
          <BillGeneration />
        </TabsContent>
      </Tabs>
    </main>
  );
}
