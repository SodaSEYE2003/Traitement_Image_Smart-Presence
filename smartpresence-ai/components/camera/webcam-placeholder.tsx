"use client";

import { Camera } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

interface WebcamPlaceholderProps {
  className?: string;
}

export function WebcamPlaceholder({ className }: WebcamPlaceholderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
      className={cn(
        "relative flex aspect-video w-full max-w-5xl items-center justify-center overflow-hidden rounded-2xl border border-slate-600/50 bg-slate-900 shadow-xl shadow-black/30",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-7 rounded-xl border border-dashed border-slate-600/35" />
      <div className="relative flex flex-col items-center gap-3 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-700 bg-slate-800">
          <Camera className="h-7 w-7 text-[#93c5fd]" />
        </div>
        <p className="text-sm font-medium text-slate-300">Flux webcam (aperçu)</p>
        <p className="max-w-sm text-xs text-slate-500">
          Le flux vidéo sera affiché ici pour la projection en classe.
        </p>
      </div>
    </motion.div>
  );
}
