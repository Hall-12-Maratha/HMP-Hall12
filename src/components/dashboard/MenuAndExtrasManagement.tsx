"use client";

import { MessMenuUpdater } from "./MessMenuUpdater";
import { ExtrasManagement } from "../mess/ExtrasManagement";

export function MenuAndExtrasManagement() {

  return (
    <div className="space-y-8">
        <MessMenuUpdater />
        <ExtrasManagement />
    </div>
  );
}
