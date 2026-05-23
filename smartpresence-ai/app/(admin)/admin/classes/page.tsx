import type { Metadata } from "next";

import { ClassesManager } from "@/components/dashboard/classes-manager";

export const metadata: Metadata = {
  title: "Classes",
};

export default function ClassesPage() {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-bold tracking-tight text-[#1E3A8A]">Gestion des classes</h2>
      <p className="text-sm text-slate-600">
        Préparez les niveaux académiques (L1, L2, L3, M1, M2...) avant la détection IA.
      </p>
      <div className="pt-2">
        <ClassesManager />
      </div>
    </div>
  );
}

