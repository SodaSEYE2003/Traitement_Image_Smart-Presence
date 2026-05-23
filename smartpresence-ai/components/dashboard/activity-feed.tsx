"use client";

import { motion } from "framer-motion";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const items = [
  {
    id: "1",
    title: "Salle A — lot de présences traité",
    time: "Il y a 2 min",
    tone: "success" as const,
  },
  {
    id: "2",
    title: "Invitation utilisateur envoyée au corps enseignant",
    time: "Il y a 18 min",
    tone: "secondary" as const,
  },
  {
    id: "3",
    title: "Rappel d'étalonnage du comptage de personnes",
    time: "Il y a 1 h",
    tone: "outline" as const,
  },
];

export function ActivityFeed() {
  return (
    <Card className="border-[#2563EB]/12">
      <CardHeader>
        <CardTitle>Activité récente</CardTitle>
        <p className="text-sm text-slate-600">
          Les opérations en direct s&apos;afficheront ici une fois le backend connecté.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="flex items-start justify-between gap-3 rounded-xl border border-[#2563EB]/10 bg-white/70 px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium text-[#0f172a]">{item.title}</p>
              <p className="mt-1 text-xs text-slate-500">{item.time}</p>
            </div>
            <Badge variant={item.tone}>En direct</Badge>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}
