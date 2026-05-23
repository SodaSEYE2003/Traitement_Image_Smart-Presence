"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, Search } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { setAdminAuthed } from "@/components/layout/auth-guard";

const titles: Record<string, string> = {
  "/admin/dashboard": "Tableau de bord",
  "/admin/classes": "Classes",
  "/admin/subjects": "Matières",
  "/admin/students": "Étudiants",
  "/admin/schedule": "Affectations classe-matière",
  "/admin/sessions": "Sessions",
  "/admin/users": "Gestion des utilisateurs",
  "/admin/attendance": "Journal des présences",
  "/admin/reports": "Rapports et analyses",
  "/admin/settings": "Paramètres",
};

export function AdminNavbar({
  onMenuClick,
}: {
  onMenuClick?: () => void;
}) {
  const pathname = usePathname();
  const title = titles[pathname ?? ""] ?? "Administration";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-[#2563EB]/10 bg-[#F8FAFC]/85 px-4 backdrop-blur-xl md:px-8">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        type="button"
        aria-label="Ouvrir le menu"
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
      </Button>
      <div className="flex flex-1 flex-col gap-1">
        <p className="text-xs font-medium uppercase tracking-wide text-[#2563EB]/80">
          Smart Presence AI
        </p>
        <h1 className="text-lg font-semibold text-[#1E3A8A]">{title}</h1>
      </div>
      <div className="hidden max-w-sm flex-1 md:flex">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Rechercher utilisateurs, sessions..."
            className="rounded-xl border-[#2563EB]/12 bg-white/90 pl-9"
          />
        </div>
      </div>
      <Button variant="ghost" size="icon" type="button" aria-label="Voir les notifications">
        <Bell className="h-5 w-5 text-[#1E3A8A]" />
      </Button>
     
      <Separator orientation="vertical" className="hidden h-8 sm:block" />
      <Link
        href="/camera/attendance"
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        Ouvrir l&apos;interface caméra
      </Link>
      <Button
        variant="secondary"
        size="sm"
        type="button"
        onClick={() => {
          setAdminAuthed(false);
          window.location.href = "/login";
        }}
      >
        Déconnexion
      </Button>
    </header>
  );
}
