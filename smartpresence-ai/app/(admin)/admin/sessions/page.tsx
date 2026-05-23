import type { Metadata } from "next";

import { SessionsManager } from "@/components/dashboard/sessions-manager";

export const metadata: Metadata = {
  title: "Sessions",
};

export default function SessionsPage() {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-bold tracking-tight text-[#1E3A8A]">Création de session</h2>
      <p className="text-sm text-slate-600">
        Démarrez une session de cours avant d&apos;utiliser la caméra pour activer le contexte classe et matière.
      </p>
      <div className="pt-2">
        <SessionsManager />
      </div>
    </div>
  );
}

