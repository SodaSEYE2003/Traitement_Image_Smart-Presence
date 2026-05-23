"use client";

import { motion } from "framer-motion";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ChartPlaceholderProps {
  title: string;
  subtitle?: string;
}

export function ChartPlaceholder({ title, subtitle }: ChartPlaceholderProps) {
  return (
    <Card className="border-dashed border-[#2563EB]/25 bg-gradient-to-br from-white/90 to-[#DBEAFE]/30">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {subtitle ? (
          <p className="text-sm text-slate-600">{subtitle}</p>
        ) : null}
      </CardHeader>
      <CardContent>
        <motion.div
          className="flex h-48 items-center justify-center rounded-xl border border-[#2563EB]/15 bg-white/60 text-sm font-medium text-slate-500"
          animate={{ opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          Zone graphique — les analyses seront branchées ici
        </motion.div>
      </CardContent>
    </Card>
  );
}
