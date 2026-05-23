import type { Metadata } from "next";

import { StudentsManager } from "@/components/dashboard/students-manager";

export const metadata: Metadata = {
  title: "Étudiants",
};

export default function StudentsPage() {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-bold tracking-tight text-[#1E3A8A]">Gestion des étudiants</h2>
      <p className="text-sm text-slate-600">
        Chaque étudiant est rattaché à une classe unique pour garantir un suivi de présence fiable.
      </p>
      <div className="pt-2">
        <StudentsManager />
      </div>
    </div>
  );
}

