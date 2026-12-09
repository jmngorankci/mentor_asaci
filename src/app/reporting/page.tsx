"use client";

import React from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useStore } from "@/lib/store";
import { formatFCFA } from "@/lib/format";
import { Card, PageHeader } from "@/components/ui/primitives";

export default function ReportingPage() {
  const { polices, compagnies, agences } = useStore();

  const parCompagnie = compagnies.map((c) => {
    const list = polices.filter((p) => p.compagnie === c.nom);
    const primes = list.reduce((s, p) => s + p.prime_totale, 0);
    const comm = Math.round((primes * c.taux_commission) / 100);
    return { nom: c.code, full: c.nom, primes, commissions: comm, count: list.length };
  });

  const parAgence = agences.map((a) => {
    const list = polices.filter((p) => p.agence_nom === a.nom);
    const primes = list.reduce((s, p) => s + p.prime_totale, 0);
    return { nom: a.nom, code: a.code, primes, polices: list.length };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reporting & Analyses"
        description="Répartition de la production par compagnie partenaire et performance par agence."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-base font-bold text-slate-900">Production par compagnie (FCFA)</h2>
          <p className="mb-4 text-xs text-slate-500">Primes émises vs commissions prévisionnelles</p>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={parCompagnie}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="nom" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(v: number) => formatFCFA(v)} />
                <Bar dataKey="primes" name="Primes" fill="#0f172a" radius={[6, 6, 0, 0]} />
                <Bar dataKey="commissions" name="Commissions" fill="#c9a227" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-bold text-slate-900">Performance par agence</h2>
          <p className="mb-4 text-xs text-slate-500">Portefeuille actif consolidé</p>
          <div className="space-y-3">
            {parAgence.map((a) => (
              <div key={a.code} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{a.nom}</p>
                  <p className="text-xs text-slate-500">{a.code} · {a.polices} police(s)</p>
                </div>
                <p className="num text-sm font-bold text-slate-900">{formatFCFA(a.primes)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
