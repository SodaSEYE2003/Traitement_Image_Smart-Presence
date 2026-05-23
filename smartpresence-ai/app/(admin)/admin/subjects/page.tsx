import type { Metadata } from "next";

import { SubjectsManager } from "@/components/dashboard/subjects-manager";

export const metadata: Metadata = {
  title: "Matières",
};

export default function SubjectsPage() {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-bold tracking-tight text-[#1E3A8A]">Gestion des matières</h2>
      <p className="text-sm text-slate-600">
        Définissez les matières et leurs descriptions pour les classes et universités du Sénégal.
      </p>
      <div className="pt-2">
        <SubjectsManager />
      </div>
    </div>
  );
}

