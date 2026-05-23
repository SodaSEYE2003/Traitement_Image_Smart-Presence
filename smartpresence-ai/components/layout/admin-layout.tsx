"use client";

import { useState } from "react";

import { AdminSidebar } from "@/components/dashboard/admin-sidebar";
import { AdminNavbar } from "@/components/dashboard/admin-navbar";
import { AdminMobileDrawer } from "@/components/dashboard/admin-mobile-drawer";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#DBEAFE]/55 via-[#F8FAFC] to-[#F8FAFC] text-[#0f172a]">
      <AdminSidebar />
      <AdminMobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex min-h-screen flex-col md:pl-64">
        <AdminNavbar onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
