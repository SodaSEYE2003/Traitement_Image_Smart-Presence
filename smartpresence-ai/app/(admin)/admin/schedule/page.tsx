import type { Metadata } from "next";

import { ScheduleManager } from "@/components/dashboard/schedule-manager";

export const metadata: Metadata = {
  title: "Affectations",
};

export default function SchedulePage() {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-bold tracking-tight text-[#1E3A8A]">Affectation classe ↔ matière</h2>
      <p className="text-sm text-slate-600">
        Associez les matières aux classes, par exemple L3 GL → Base de données.
      </p>
      <div className="pt-2">
        <ScheduleManager />
      </div>
    </div>
  );
}

