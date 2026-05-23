import type { Metadata } from "next";

import { StatCard } from "@/components/dashboard/stat-card";
import { ChartPlaceholder } from "@/components/dashboard/chart-placeholder";
import { ActivityFeed } from "@/components/dashboard/activity-feed";

export const metadata: Metadata = {
  title: "Tableau de bord",
};

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Utilisateurs enregistrés"
          value="1 248"
          hint="+48 ce mois-ci"
          icon="users"
          delay={0}
        />
        <StatCard
          title="Présences aujourd'hui"
          value="312"
          hint="Session du matin"
          icon="attendance"
          delay={0.05}
        />
        <StatCard
          title="Personnes actuellement dans la salle"
          value="42"
          hint="Bâtiment B · Labo 3"
          icon="room"
          delay={0.1}
        />
        <StatCard
          title="Taux de présence hebdomadaire"
          value="94 %"
          hint="Sur 7 jours glissants"
          icon="rate"
          delay={0.15}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <ChartPlaceholder
            title="Tendance des présences"
            subtitle="Pointages quotidiens vs objectifs"
          />
          <ChartPlaceholder
            title="Carte de fréquentation"
            subtitle="Aperçu d'utilisation des salles"
          />
        </div>
        <div className="space-y-6">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
