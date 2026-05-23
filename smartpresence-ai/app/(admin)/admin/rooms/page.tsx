import type { Metadata } from "next";

import { RoomsManager } from "@/components/dashboard/rooms-manager";

export const metadata: Metadata = {
  title: "Salles",
};

export default function RoomsPage() {
  return (
    <div className="space-y-2">
      <h2 className="text-2xl font-bold tracking-tight text-[#1E3A8A]">Gestion des salles</h2>
      <p className="text-sm text-slate-600">
        Créez et gérez les salles de cours pour organiser les sessions.
      </p>
      <div className="pt-2">
        <RoomsManager />
      </div>
    </div>
  );
}