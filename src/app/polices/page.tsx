"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileDiff, Search, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatDateFR, formatFCFA } from "@/lib/format";
import { libelleFormule } from "@/lib/options";
import { Badge, Button, Card, PageHeader } from "@/components/ui/primitives";

export default function PolicesPage() {
  const { polices } = useStore();
  const [q, setQ] = useState("");
  const [statut, setStatut] = useState("all");

  const filtered = polices.filter((p) => {
    const matchQ = `${p.numero} ${p.client_nom} ${p.immatriculation} ${p.compagnie} ${p.asaci_policy_number || ""}`
      .toLowerCase()
      .includes(q.toLowerCase());
    const matchS = statut === "all" || p.statut === statut;
    return matchQ && matchS;
  });

  const badgeStatut = (s: string) => {
    if (s === "actif") return <Badge variant="success">En cours</Badge>;
    if (s === "suspendu") return <Badge variant="warning">Suspendue</Badge>;
    if (s === "resilie" || s === "annule") return <Badge variant="danger">{s === "resilie" ? "Résiliée" : "Annulée"}</Badge>;
    return <Badge variant="neutral">{s}</Badge>;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Polices d'assurance"
        description="Portefeuille des contrats émis, suivi des échéances et accès direct aux avenants ASACI."
        actions={
          <Link href="/asaci">
            <Button variant="gold">Nouvelle souscription ASACI</Button>
          </Link>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="N° police, client, immatriculation..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#c9a227]"
          />
        </div>
        <select
          value={statut}
          onChange={(e) => setStatut(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="all">Tous les statuts</option>
          <option value="actif">En cours</option>
          <option value="suspendu">Suspendues</option>
          <option value="resilie">Résiliées</option>
        </select>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Police / ASACI</th>
                <th className="px-6 py-3">Client & Véhicule</th>
                <th className="px-6 py-3">Compagnie</th>
                <th className="px-6 py-3">Validité</th>
                <th className="px-6 py-3 text-right">Prime TTC</th>
                <th className="px-6 py-3">Statut</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5">
                    <div className="font-mono text-xs font-bold text-slate-900">{p.numero}</div>
                    <div className="font-mono text-[11px] text-[#9a7813]">{p.asaci_policy_number || p.asaci_contract_id || "Cabinet"}</div>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="font-medium text-slate-900">{p.client_nom}</div>
                    <div className="font-mono text-xs text-slate-500">{p.immatriculation}</div>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="text-slate-800">{p.compagnie}</div>
                    <div className="text-xs text-slate-500">{libelleFormule(p.formule)}</div>
                  </td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">
                    {formatDateFR(p.date_effet)} → {formatDateFR(p.date_echeance)}
                  </td>
                  <td className="num px-6 py-3.5 text-right font-bold text-slate-900">{formatFCFA(p.prime_totale)}</td>
                  <td className="px-6 py-3.5">{badgeStatut(p.statut)}</td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/avenants?police=${p.id}`}>
                        <Button size="sm" variant="outline" title="Créer un avenant ASACI">
                          <FileDiff className="h-3.5 w-3.5" />
                          Avenant
                        </Button>
                      </Link>
                      <Link href="/attestations">
                        <Button size="sm" variant="ghost" title="Attestations">
                          <ShieldCheck className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
