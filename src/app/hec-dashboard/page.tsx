
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { ShieldCheck, Newspaper, Shield, UserCircle, CalendarDays, Utensils, ShoppingBasket, Wrench, Bell } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { ComplaintManagement } from "@/components/dashboard/ComplaintManagement";
import { WebsiteUpdates } from "@/components/dashboard/WebsiteUpdates";
import { ProfileSettings } from "@/components/student/ProfileSettings";
import { MessMenuView } from "@/components/dashboard/MessMenuView";
import { ExtrasView } from "@/components/dashboard/ExtrasView";
import { FacilityManagement } from "@/components/dashboard/FacilityManagement";
import { HallAnnouncements } from "@/components/dashboard/HallAnnouncements";
import { AnnouncementsViewer } from "@/components/dashboard/AnnouncementsViewer";
import { ResponsiveTabsNav } from "@/components/ResponsiveTabsNav";

export default function HecDashboard() {
  const { member, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("complaints");
  const [activeMenuTab, setActiveMenuTab] = useState("menu_management");

  useEffect(() => {
    if (!loading && (!member || member.role !== "hec" || !member.verified)) {
      router.replace("/signup");
    }
  }, [member, loading, router]);

  const dashboardTabs = [
    { value: "profile", label: "Profile", icon: <UserCircle className="mr-2" /> },
    { value: "menu", label: "Menu", icon: <Utensils className="mr-2" /> },
    { value: "facilities", label: "Facilities", icon: <Wrench className="mr-2" /> },
    { value: "complaints", label: "Complaints", icon: <Shield className="mr-2" /> },
    { value: "announcements", label: "Announcements", icon: <Bell className="mr-2" /> },
    { value: "website_updates", label: "Website Updates", icon: <Newspaper className="mr-2" /> },
  ];

  const menuTabs = [
    { value: "menu_management", label: "Menu", icon: <CalendarDays className="mr-2" /> },
    { value: "extras_view", label: "Extras", icon: <ShoppingBasket className="mr-2" /> },
  ];

  if (loading || !member) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <Skeleton className="h-full w-full" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-background p-4 md:p-8">
       
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-2">
            <div className="p-3 bg-accent/10 rounded-full">
                <ShieldCheck className="w-8 h-8 text-accent" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-primary">HEC Dashboard for Hall 12</h1>
              <p className="text-md md:text-lg text-muted-foreground">Welcome, {member.name}!</p>
            </div>
        </div>
        <p className="text-muted-foreground mb-8">This is the HEC management portal for Hall 12. Use the tabs below to navigate features.</p>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <ResponsiveTabsNav
              tabs={dashboardTabs}
              defaultValue="complaints"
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
            <FacilityManagement />
          </TabsContent>
          <TabsContent value="complaints">
            <ComplaintManagement />
          </TabsContent>
          <TabsContent value="announcements">
            <div className="grid md:grid-cols-2 gap-8 items-start">
              <HallAnnouncements />
              <AnnouncementsViewer />
            </div>
          </TabsContent>
          <TabsContent value="website_updates">
            <WebsiteUpdates />
          </TabsContent>
        </Tabs>
    </main>
  );
}
