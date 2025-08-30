
"use client";

import { useMediaQuery } from "@/hooks/use-media-query";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ReactNode } from "react";

interface Tab {
  value: string;
  label: string;
  icon: ReactNode;
}

interface ResponsiveTabsNavProps {
  tabs: Tab[];
  defaultValue: string;
  onTabChange: (value: string) => void;
  className?: string;
}

export function ResponsiveTabsNav({ tabs, defaultValue, onTabChange, className }: ResponsiveTabsNavProps) {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (isDesktop) {
    return (
      <TabsList className={className}>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.icon}
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    );
  }

  return (
    <div className={className}>
      <Select onValueChange={onTabChange} defaultValue={defaultValue}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a tab" />
        </SelectTrigger>
        <SelectContent>
          {tabs.map((tab) => (
            <SelectItem key={tab.value} value={tab.value}>
              <div className="flex items-center gap-2">
                {tab.icon}
                <span>{tab.label}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
