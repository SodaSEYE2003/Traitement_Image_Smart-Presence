"use client";

import { motion } from "framer-motion";
import {
  ScanFace,
  TrendingUp,
  UserCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const ICONS = {
  users: Users,
  attendance: UserCheck,
  room: ScanFace,
  rate: TrendingUp,
} satisfies Record<string, LucideIcon>;

export type StatIconKey = keyof typeof ICONS;

interface StatCardProps {
  title: string;
  value: string;
  hint?: string;
  icon: StatIconKey;
  delay?: number;
}

export function StatCard({ title, value, hint, icon, delay = 0 }: StatCardProps) {
  const Icon = ICONS[icon];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
    >
      <Card className={cn("overflow-hidden border-[#2563EB]/12 bg-white/80")}>
        <CardContent className="flex items-start justify-between gap-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {title}
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight text-[#1E3A8A]">
              {value}
            </p>
            {hint ? (
              <p className="mt-2 text-xs font-medium text-[#2563EB]/90">{hint}</p>
            ) : null}
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2563EB] to-indigo-600 text-white shadow-lg shadow-[#2563EB]/25">
            <Icon className="h-5 w-5" aria-hidden />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
