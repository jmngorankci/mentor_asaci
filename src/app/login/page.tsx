"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, LogIn, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { PROFILS } from "@/lib/options";
import type { UserProfil } from "@/lib/types";
import { Button, Card } from "@/components/ui/primitives";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [profil, setProfil] = useState<UserProfil>("directeur");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      toast.error("Supabase n'est pas configuré dans .env.local.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          toast.error(error.message);
          return;
        }
        toast.success("Connexion réussie !");
        router.push("/");
        router.refresh();
      } else {
        const res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            password,
            full_name: fullName || email.split("@")[0],
            profil,
          }),
        });
        const json = await res.json();
        if (!json.ok) {
          toast.error(json.error || "Impossible de créer le compte.");
          return;
        }
        // Connexion automatique immédiate
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) {
          toast.success("Compte créé et confirmé ! Connectez-vous maintenant.");
          setMode("login");
          return;
        }
        toast.success("Compte créé et connecté !");
        router.push("/");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0f172a] p-4 lg:justify-end lg:pr-16 xl:pr-24">
      {/* Image de fond plein écran : conseiller, client et SUV sur le pont d'Abidjan à gauche, carte de connexion à droite */}
      <img
        src="/images/login-bg.jpg"
        alt="Conseiller MENTOR COURTAGE et client sur le pont d'Abidjan"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Voile directionnel bleu nuit à droite pour une lisibilité parfaite du formulaire */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#0f172a]/92 via-[#0f172a]/60 to-[#0f172a]/15" />

      <Card className="relative z-10 w-full max-w-md border-white/15 bg-white/95 p-8 shadow-2xl backdrop-blur-md">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0f172a] font-heading text-sm font-bold text-[#e2be4b] ring-1 ring-[#c9a227]/50">
            MC
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">MENTOR COURTAGE</h1>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#9a7813]">
              Web V3.0 · Assurance Auto
            </p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === "login" ? "bg-[#0f172a] text-white" : "text-slate-600"
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === "signup" ? "bg-[#0f172a] text-white" : "text-slate-600"
            }`}
          >
            Créer un compte
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <>
              <div>
                <label className="text-xs font-medium text-slate-600">Nom complet</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jean-Marc N'Goran"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#c9a227]"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Profil / Rôle</label>
                <select
                  value={profil}
                  onChange={(e) => setProfil(e.target.value as UserProfil)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#c9a227]"
                >
                  {Object.entries(PROFILS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div>
            <label className="text-xs font-medium text-slate-600">Adresse e-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="directeur@mentor-courtage.ci"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#c9a227]"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600">Mot de passe</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#c9a227]"
            />
          </div>

          <Button type="submit" variant="gold" className="w-full" disabled={loading}>
            {mode === "login" ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            {loading ? "Traitement..." : mode === "login" ? "Se connecter" : "Créer le compte"}
          </Button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Lock className="h-3.5 w-3.5 text-[#a58112]" /> Authentification sécurisée
          </span>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="font-medium text-slate-700 underline hover:text-slate-900 cursor-pointer"
          >
            Continuer en aperçu
          </button>
        </div>
      </Card>

      <div className="pointer-events-none fixed bottom-8 left-10 z-10 hidden max-w-sm text-left lg:block">
        <p className="font-heading text-lg font-bold tracking-tight text-white drop-shadow">
          Votre mobilité, notre protection.
        </p>
        <p className="mt-1 text-xs font-medium text-[#f3d46b] drop-shadow">
          MENTOR COURTAGE · Plateforme intégrée ASACI Centurion
        </p>
      </div>
    </div>
  );
}
