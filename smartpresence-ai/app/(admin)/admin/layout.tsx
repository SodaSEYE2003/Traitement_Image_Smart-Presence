import type { Metadata } from "next";

import { AuthGuard } from "@/components/layout/auth-guard";
import { AdminLayout } from "@/components/layout/admin-layout";

export const metadata: Metadata = {
  title: {
    default: "Administration · Smart Presence AI",
    template: "%s · Smart Presence AI",
  },
};

export default function AdminSegmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <AdminLayout>{children}</AdminLayout>
    </AuthGuard>
  );
}
