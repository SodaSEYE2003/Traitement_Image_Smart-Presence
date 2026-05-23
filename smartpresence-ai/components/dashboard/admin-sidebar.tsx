"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BarChart3,
  Settings,
  Sparkles,
  GraduationCap,
  BookOpen,
  UserSquare2,
  CalendarRange,
  Link2,
  MapPin,
} from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

const nav = [
  { href: "/admin/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/admin/classes", label: "Classes", icon: GraduationCap },
  { href: "/admin/subjects", label: "Matières", icon: BookOpen },
  { href: "/admin/rooms", label: "Salles", icon: MapPin },
  { href: "/admin/students", label: "Étudiants", icon: UserSquare2 },
  { href: "/admin/schedule", label: "Affectations", icon: Link2 },
  { href: "/admin/sessions", label: "Sessions", icon: CalendarRange },
  { href: "/admin/users", label: "Gestion des utilisateurs", icon: Users },
  { href: "/admin/attendance", label: "Journal des présences", icon: ClipboardList },
  { href: "/admin/reports", label: "Rapports et analyses", icon: BarChart3 },
  { href: "/admin/settings", label: "Paramètres", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-[#2563EB]/10 bg-white/75 backdrop-blur-xl md:flex">
      <div className="flex h-16 items-center gap-2 px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-indigo-600 text-white shadow-lg shadow-[#2563EB]/30">
          <Sparkles className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Smart Presence
          </p>
          <p className="text-sm font-bold text-[#1E3A8A]">Administration</p>
        </div>
      </div>
      <Separator />
      <nav className="flex flex-1 flex-col gap-1 p-3">
        {nav.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="relative block rounded-xl">
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#2563EB]/12 to-indigo-500/10 shadow-inner"
                  transition={{ type: "spring", stiffness: 380, damping: 35 }}
                />
              )}
              <span
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "text-[#1E3A8A]"
                    : "text-slate-600 hover:bg-[#DBEAFE]/50 hover:text-[#1E3A8A]"
                )}
              >
                <Icon className="h-5 w-5 shrink-0 opacity-80" aria-hidden />
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4">
        <div className="rounded-xl border border-[#2563EB]/15 bg-gradient-to-br from-[#DBEAFE]/80 to-white/80 p-3 text-xs text-slate-600 shadow-sm">
          <p className="font-semibold text-[#1E3A8A]">Aperçu interface</p>
          <p className="mt-1 leading-relaxed">
            Le branchement backend viendra plus tard. Les routes caméra sont publiques pour les affichages en salle.
          </p>
        </div>
      </div>
    </aside>
  );
}
