"use client";

import { motion } from "framer-motion";

interface PulsePeopleCounterProps {
  count: number;
}

export function PulsePeopleCounter({ count }: PulsePeopleCounterProps) {
  const label = String(count).padStart(2, "0");

  return (
    <motion.div
      className="relative flex flex-col items-center justify-center px-6"
      animate={{ scale: [1, 1.008, 1] }}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <div className="rounded-2xl border border-slate-600/70 bg-slate-900/95 px-12 py-10 text-center shadow-xl shadow-black/35 md:px-16 md:py-12">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
          Personnes dans la salle
        </p>
        <p className="mt-4 font-mono text-6xl font-bold tabular-nums text-white md:text-8xl">
          {label}
        </p>
      </div>
    </motion.div>
  );
}
