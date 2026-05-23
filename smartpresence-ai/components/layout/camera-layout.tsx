"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, ScanFace, Users } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

const tabs = [
  { href: "/camera/attendance", label: "Présence", icon: ScanFace },
  { href: "/camera/counting", label: "Comptage", icon: Users },
];

export function CameraLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#0c111d] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#101827_0%,#0c111d_55%,#0a0f18_100%)]" />

      <header className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 px-6 py-5 md:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/90 text-slate-200 shadow-sm">
            <Camera className="h-6 w-6 text-[#93c5fd]" aria-hidden />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Smart Presence AI
            </p>
            <p className="text-lg font-semibold tracking-tight text-white">
              Affichage salle
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-xl border border-slate-700/90 bg-slate-900/70 p-1">
          {tabs.map((tab) => {
            const active = pathname === tab.href;
            const Icon = tab.icon;
            return (
              <Link key={tab.href} href={tab.href} className="relative">
                {active ? (
                  <motion.span
                    layoutId="camera-tab"
                    className="absolute inset-0 rounded-lg bg-[#2563EB] shadow-sm"
                    transition={{ type: "spring", stiffness: 400, damping: 35 }}
                  />
                ) : null}
                <span
                  className={cn(
                    "relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                    active ? "text-white" : "text-slate-400 hover:bg-slate-800/80 hover:text-slate-200"
                  )}
                >
                  <Icon className="h-4 w-4 opacity-90" />
                  {tab.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </header>

      <div className="relative z-10 px-4 pb-10 pt-6 md:px-10">{children}</div>
    </div>
  );
}
