"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  BarChart3,
  Settings,
  X,
  GraduationCap,
  BookOpen,
  UserSquare2,
  CalendarRange,
  Link2,
  MapPin,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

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

export function AdminMobileDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-[#0f172a]/40 backdrop-blur-sm md:hidden"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 left-0 z-50 flex w-[min(88vw,280px)] flex-col border-r border-[#2563EB]/10 bg-white/95 backdrop-blur-xl md:hidden"
          >
            <div className="flex h-14 items-center justify-between px-4">
              <span className="text-sm font-bold text-[#1E3A8A]">Menu</span>
              <Button variant="ghost" size="icon" type="button" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 p-3">
              {nav.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/admin/dashboard" &&
                    pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                      active
                        ? "bg-gradient-to-r from-[#2563EB]/15 to-indigo-500/10 text-[#1E3A8A]"
                        : "text-slate-600 hover:bg-[#DBEAFE]/50"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
