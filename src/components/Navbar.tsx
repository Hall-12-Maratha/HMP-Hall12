
"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { ProjectLogo } from "./ProjectLogo";
import { Button } from "./ui/button";
import { LogoutButton } from "./LogoutButton";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Menu, Home, UserCircle, LogIn } from "lucide-react";

const getDashboardRoute = (role: string | undefined) => {
  switch (role) {
    case "admin":
      return "/admin-dashboard";
    case "student":
      return "/student-dashboard";
    case "hec":
      return "/hec-dashboard";
    case "mess_manager":
      return "/mess-dashboard";
    default:
      return "/auth";
  }
};

export function Navbar() {
  const { member, user } = useAuth();

  const dashboardLink = member ? getDashboardRoute(member.role) : "/auth";

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <ProjectLogo />

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {user && member ? (
            <>
              <Link
                href={dashboardLink}
                className="transition-colors hover:text-foreground/80 text-foreground"
              >
                Dashboard
              </Link>
              <LogoutButton />
            </>
          ) : (
            <Button asChild>
              <Link href="/auth">Login / Sign Up</Link>
            </Button>
          )}
        </nav>

        {/* Mobile Nav */}
        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <div className="flex flex-col gap-6 pt-10">
                {user && member ? (
                  <>
                     <Link
                      href={dashboardLink}
                      className="flex items-center gap-2 text-lg font-semibold"
                    >
                      <Home className="h-5 w-5" />
                      Dashboard
                    </Link>
                    <div className="mt-auto">
                        <LogoutButton />
                    </div>
                  </>
                ) : (
                  <Link
                    href="/auth"
                    className="flex items-center gap-2 text-lg font-semibold"
                  >
                    <LogIn className="h-5 w-5" />
                    Login / Sign Up
                  </Link>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
