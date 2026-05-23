"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function formatTime(d: Date) {
  return d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function formatDate(d: Date) {
  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function LiveClock({ large }: { large?: boolean }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-right"
    >
      <p
        suppressHydrationWarning
        className={
          large
            ? "font-mono text-5xl font-bold tracking-tight text-white md:text-6xl"
            : "font-mono text-2xl font-semibold text-white"
        }
      >
        {now ? formatTime(now) : "--:--:--"}
      </p>
      <p
        suppressHydrationWarning
        className={large ? "mt-2 text-sm text-slate-500" : "text-xs text-slate-500"}
      >
        {now ? formatDate(now) : ""}
      </p>
    </motion.div>
  );
}
