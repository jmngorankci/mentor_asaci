"use client";

import React, { useState } from "react";
import { Activity, Building2, CheckCircle2, RefreshCw, RotateCcw, Save, ShieldAlert, Users } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { Badge, Button, Card, PageHeader } from "@/components/ui/primitives";
import { UtilisateursPanel } from "@/components/parametres/UtilisateursPanel";

export default function ParametresPage() {
  const { parametres, updateParametres, auditLogs, addAuditLog, resetDemo } = useStore();
  const [tab, setTab] = useState<"general" | "utilisateurs" | "audit">("general");
  const [form, setForm] = useState(parametres);
  const [testing, setTesting] = useState(false);

  function save(e: React.FormEvent) {
    e.preventDefault();
    updateParametres(form);
    toast.success("Paramètres du cabinet et configuration ASACI enregistrés.");
  }

  async function testerAsaci() {
    setTesting(true);
    try {
      const res = await fetch("/api/asaci", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ping" }),
      });
      const json = await res.json();
      addAuditLog({
        mode: json.mode || "simulator",
        methode: "GET",
        chemin: "/provider/lnk-broker-companies?page=0&size=50",
        statut_http: json.status || 200,
        succes: Boolean(json.ok),
        latence_ms: json.latencyMs || 95,
        erreur_title: json.problem?.title,
        erreur_detail: json.problem?.detail,
      });
      if (json.ok) {
        toast.success(`Connexion ASACI opérationnelle (mode ${json.mode}, ${json.latencyMs} ms).`);
      } else {
        toast.error(json.problem?.detail || "Échec du test ASACI.");
      }
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Paramètres, Utilisateurs & Audit"
        description="Configuration du cabinet MENTOR COURTAGE, gestion des comptes utilisateurs Supabase, connexion ASACI et journal d'audit."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              resetDemo();
              toast.info("Cache local réinitialisé.");
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Réinitialiser cache
          </Button>
        }
      />

      {/* Onglets */}
      <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-white p-1">
        {[
          { id: "general", label: "Cabinet & ASACI", icon: Building2 },
          { id: "utilisateurs", label: "Utilisateurs & Accès", icon: Users },
          { id: "audit", label: `Journal d'audit ASACI (${auditLogs.length})`, icon: Activity },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              tab === t.id ? "bg-[#0f172a] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Onglet 1 : Cabinet & ASACI */}
      {tab === "general" && (
        <form onSubmit={save} className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Identité du cabinet</h2>
            <div>
              <label className="text-xs font-medium text-slate-600">Raison sociale</label>
              <input value={form.raison_sociale} onChange={(e) => setForm({ ...form, raison_sociale: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-slate-600">N° Agrément CIMA</label>
                <input value={form.numero_agrement} onChange={(e) => setForm({ ...form, numero_agrement: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Téléphone</label>
                <input value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Taxe CIMA par défaut (%)</label>
                <input type="number" step={0.1} value={form.taux_taxe} onChange={(e) => setForm({ ...form, taux_taxe: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">Commission par défaut (%)</label>
                <input type="number" step={0.5} value={form.commission_defaut} onChange={(e) => setForm({ ...form, commission_defaut: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Mentions légales quittance</label>
              <textarea rows={2} value={form.mentions_quittance} onChange={(e) => setForm({ ...form, mentions_quittance: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Connexion ASACI Centurion v1.0</h2>
              <Button type="button" size="sm" variant="outline" onClick={testerAsaci} disabled={testing}>
                <RefreshCw className={`h-3.5 w-3.5 ${testing ? "animate-spin" : ""}`} />
                Tester
              </Button>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600">Environnement actif</label>
              <select
                value={form.asaci_mode}
                onChange={(e) => setForm({ ...form, asaci_mode: e.target.value as typeof form.asaci_mode })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="simulator">Simulateur Centurion réaliste (sans clé)</option>
                <option value="preprod">Préproduction ASACI (horizon-broker.pp.asaci.tech)</option>
                <option value="prod">Production ASACI</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">URL de base API</label>
              <input value={form.asaci_base_url} onChange={(e) => setForm({ ...form, asaci_base_url: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-slate-600">X-Workspace</label>
                <input value={form.asaci_workspace} onChange={(e) => setForm({ ...form, asaci_workspace: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono" />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-600">X-Broker-Code</label>
                <input value={form.asaci_broker_code} onChange={(e) => setForm({ ...form, asaci_broker_code: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono" />
              </div>
            </div>
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <strong>Sécurité :</strong> Le secret HMAC <code className="font-mono">ASACI_API_SECRET</code> et <code className="font-mono">ASACI_API_KEY_ID</code> se renseignent uniquement dans <code className="font-mono">.env.local</code> côté serveur et ne transitent jamais côté navigateur.
            </p>
            <div className="flex justify-end">
              <Button type="submit" variant="gold">
                <Save className="h-4 w-4" />
                Enregistrer la configuration
              </Button>
            </div>
          </Card>
        </form>
      )}

      {/* Onglet 2 : Utilisateurs & Accès */}
      {tab === "utilisateurs" && <UtilisateursPanel />}

      {/* Onglet 3 : Journal d'audit API ASACI */}
      {tab === "audit" && (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#a58112]" />
              <h2 className="text-base font-bold text-slate-900">Journal d&apos;audit des appels API ASACI Centurion</h2>
            </div>
            <Badge variant="neutral">{auditLogs.length} appels tracés</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Mode</th>
                  <th className="px-6 py-3">Requête</th>
                  <th className="px-6 py-3">Statut HTTP</th>
                  <th className="px-6 py-3 text-right">Latence</th>
                  <th className="px-6 py-3">Horodatage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3"><Badge variant={l.mode === "simulator" ? "gold" : "success"}>{l.mode}</Badge></td>
                    <td className="px-6 py-3 font-mono text-slate-800">
                      <span className="mr-2 font-bold text-slate-900">{l.methode}</span>
                      {l.chemin}
                    </td>
                    <td className="px-6 py-3">
                      {l.succes ? (
                        <Badge variant="success"><CheckCircle2 className="h-3 w-3" /> {l.statut_http}</Badge>
                      ) : (
                        <Badge variant="danger"><ShieldAlert className="h-3 w-3" /> {l.statut_http} {l.erreur_title}</Badge>
                      )}
                    </td>
                    <td className="num px-6 py-3 text-right text-slate-600">{l.latence_ms} ms</td>
                    <td className="px-6 py-3 font-mono text-slate-400">{l.created_at.replace("T", " ").slice(0, 19)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
