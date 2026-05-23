"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useState } from "react";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { setAdminAuthed } from "@/components/layout/auth-guard";

function LoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/admin/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <Card className="w-full max-w-md border-[#2563EB]/15 shadow-xl shadow-[#1E3A8A]/10">
      <CardHeader className="space-y-3 pb-2">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-indigo-600 text-white shadow-lg shadow-[#2563EB]/30">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <CardTitle className="text-xl">Connexion administrateur</CardTitle>
            
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-2">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            E-mail
          </label>
          <Input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@ecole.fr"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-600">
            Mot de passe
          </label>
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>
        <Button
          type="button"
          className="w-full"
          onClick={() => {
            setAdminAuthed(true);
            window.location.href = next.startsWith("/") ? next : "/admin/dashboard";
          }}
        >
          Accéder au tableau de bord
        </Button>
        <p className="text-center text-xs text-slate-500">
          Écran de classe ?{" "}
          <Link href="/camera/attendance" className="font-semibold text-[#2563EB] hover:underline">
            Ouvrir l&apos;interface caméra
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-48 w-full max-w-md animate-pulse rounded-2xl bg-white/60" />}>
      <LoginForm />
    </Suspense>
  );
}
