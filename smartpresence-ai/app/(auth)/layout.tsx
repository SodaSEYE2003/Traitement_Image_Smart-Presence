import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Connexion admin · Smart Presence AI",
  description: "Accès administrateur à Smart Presence AI",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] bg-[radial-gradient(ellipse_at_top,_rgba(219,234,254,0.9),transparent_55%)] px-4 py-12">
      {children}
    </div>
  );
}
