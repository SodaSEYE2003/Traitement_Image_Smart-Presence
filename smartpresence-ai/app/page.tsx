import type { Metadata } from "next";
import Link from "next/link";
import { ScanFace, ShieldCheck, Sparkles, Users } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Présence intelligente pour salles de classe",
  description:
    "Automatisez le pointage et suivez l’occupation des salles en temps réel grâce à l’intelligence artificielle. Pour écoles, universités et centres de formation.",
};

const fonctionnalites = [
  {
    titre: "Pointage automatique par reconnaissance faciale",
    texte:
      "Une personne est validée uniquement si son visage est reconnu, sa main est levée et sa présence vivante est confirmée.",
    icon: ScanFace,
  },
  {
    titre: "Comptage en temps réel",
    texte:
      "Visualisez instantanément le nombre de personnes présentes dans la salle.",
    icon: Users,
  },
  {
    titre: "Sécurité anti-fraude",
    texte:
      "Les photos, vidéos et tentatives de fraude sont automatiquement rejetées grâce à la détection de vivacité.",
    icon: ShieldCheck,
  },
];

export default function HomePage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#F8FAFC] text-[#0f172a]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-10%,rgba(219,234,254,0.9),transparent_50%),radial-gradient(ellipse_80%_50%_at_100%_50%,rgba(99,102,241,0.08),transparent_55%)]"
        aria-hidden
      />

      <header className="relative z-10 border-b border-[#2563EB]/8 bg-white/55 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 md:px-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-indigo-600 text-white shadow-md shadow-[#2563EB]/20">
              <Sparkles className="h-5 w-5" aria-hidden />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-[#1E3A8A]">
              SmartPresence AI
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-16 md:px-10 md:pb-28 md:pt-20">
          <p className="mx-auto max-w-3xl text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#2563EB]">
            Écoles · Universités · Centres de formation
          </p>
          <h1 className="mx-auto mt-5 max-w-4xl text-center text-[2rem] font-bold leading-[1.15] tracking-tight text-[#0f172a] md:text-5xl md:leading-[1.12] lg:text-[3.25rem]">
            Présence intelligente pour salles de classe
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-center text-lg leading-relaxed text-slate-600 md:text-xl md:leading-relaxed">
            Automatisez le pointage et suivez l’occupation des salles en temps réel grâce à
            l’intelligence artificielle.
          </p>
          <div className="mx-auto mt-10 flex max-w-xl flex-col items-stretch justify-center gap-3 sm:max-w-none sm:flex-row sm:gap-4">
            <Link
              href="/admin/dashboard"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 min-w-[200px] rounded-xl px-8 text-base shadow-lg shadow-[#2563EB]/20"
              )}
            >
              Accéder au tableau de bord
            </Link>
            <Link
              href="/camera/attendance"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 min-w-[200px] rounded-xl border-[#2563EB]/25 bg-white/90 px-8 text-base text-[#1E3A8A] backdrop-blur-sm hover:bg-[#F8FAFC]"
              )}
            >
              Ouvrir l’écran caméra
            </Link>
          </div>
        </section>

        {/* Fonctionnalités */}
        <section className="border-t border-[#2563EB]/10 bg-white/40 py-20 backdrop-blur-sm md:py-24">
          <div className="mx-auto max-w-6xl px-6 md:px-10">
            <h2 className="text-center text-2xl font-bold tracking-tight text-[#1E3A8A] md:text-3xl">
              Fonctionnalités
            </h2>
            <div className="mt-12 grid gap-6 md:mt-14 md:grid-cols-3 md:gap-8">
              {fonctionnalites.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.titre}
                    className="flex flex-col rounded-2xl border border-[#2563EB]/12 bg-white/80 p-8 shadow-sm shadow-[#1E3A8A]/5 backdrop-blur-md transition hover:border-[#2563EB]/22 hover:shadow-md"
                  >
                    <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-indigo-600 text-white shadow-md shadow-[#2563EB]/18">
                      <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                    </div>
                    <h3 className="text-lg font-semibold leading-snug text-[#0f172a]">
                      {item.titre}
                    </h3>
                    <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
                      {item.texte}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bénéfices */}
        <section className="mx-auto max-w-6xl px-6 py-20 md:px-10 md:py-24">
          <div className="mx-auto max-w-3xl rounded-2xl border border-[#2563EB]/12 bg-gradient-to-br from-white/95 to-[#DBEAFE]/35 p-10 text-center shadow-sm md:p-12">
            <p className="text-lg leading-relaxed text-slate-700 md:text-xl md:leading-relaxed">
              SmartPresence AI aide les établissements à gagner du temps, réduire la fraude et
              obtenir des données fiables sur la présence.
            </p>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[#2563EB]/10 bg-white/60 py-10 text-center backdrop-blur-md">
        <p className="text-sm font-medium text-slate-600">
          Salles de classe intelligentes avec SmartPresence AI.
        </p>
      </footer>
    </div>
  );
}
