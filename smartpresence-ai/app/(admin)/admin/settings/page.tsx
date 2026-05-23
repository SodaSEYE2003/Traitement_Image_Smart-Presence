import type { Metadata } from "next";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Paramètres",
};

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#1E3A8A]">
          Paramètres
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Aperçu des préférences — la persistance arrivera avec le backend.
        </p>
      </div>

      <Card className="border-[#2563EB]/12">
        <CardHeader>
          <CardTitle>Organisation</CardTitle>
          <CardDescription>Informations de base du tenant.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Nom de l&apos;établissement
              </label>
              <Input defaultValue="Académie démo Smart Presence" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Fuseau horaire
              </label>
              <Input defaultValue="Europe/Paris" />
            </div>
          </div>
          <Separator />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button">
              Réinitialiser
            </Button>
            <Button type="button">Enregistrer</Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-[#2563EB]/12">
        <CardHeader>
          <CardTitle>Seuils de détection</CardTitle>
          <CardDescription>
            À affiner avec la MLOps — valeurs numériques fictives pour l&apos;instant.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Confiance minimale
            </label>
            <Input defaultValue="0,92" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Pas entre images (ms)
            </label>
            <Input defaultValue="120" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
