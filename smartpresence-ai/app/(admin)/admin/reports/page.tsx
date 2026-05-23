import type { Metadata } from "next";
import { AreaChart, PieChart, Activity } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Rapports",
};

const tiles = [
  {
    title: "Entonnoir de présence",
    description: "À l'heure vs retard vs absent",
    icon: AreaChart,
  },
  {
    title: "Utilisation des enseignants",
    description: "Sessions par intervenant",
    icon: PieChart,
  },
  {
    title: "Occupation des salles",
    description: "Cartes de chaleur et pics",
    icon: Activity,
  },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#1E3A8A]">
          Rapports et analyses
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Tuiles d&apos;analyse fictives — brancher les graphiques lorsque les données seront prêtes.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Card key={tile.title} className="border-[#2563EB]/12">
              <CardHeader className="flex flex-row items-start gap-3 space-y-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DBEAFE] text-[#1E3A8A]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-base">{tile.title}</CardTitle>
                  <p className="mt-1 text-sm text-slate-600">{tile.description}</p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-[#2563EB]/25 bg-gradient-to-br from-white to-[#DBEAFE]/40 text-xs font-medium text-slate-500">
                  Zone de visualisation (aperçu)
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
