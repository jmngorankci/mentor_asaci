"use client";

import React from "react";
import { Download, Wallet } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { formatDateFR, formatFCFA } from "@/lib/format";
import { MODES_PAIEMENT } from "@/lib/options";
import { Badge, Button, Card, PageHeader, StatCard } from "@/components/ui/primitives";

export default function EncaissementsPage() {
  const { paiements } = useStore();
  const total = paiements.reduce((s, p) => s + p.montant, 0);
  const mobile = paiements.filter((p) => ["wave", "orange", "mtn"].includes(p.mode)).reduce((s, p) => s + p.montant, 0);

  function exportCsv() {
    const header = "Reference;Date;Police;Client;Mode;Montant;Agence\n";
    const rows = paiements
      .map((p) => `${p.reference};${p.date_paiement};${p.numero_police};${p.client_nom};${p.mode};${p.montant};${p.agence_nom || ""}`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `encaissements-mentor-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Export CSV téléchargé.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Journal des encaissements"
        description="Suivi consolidé des règlements guichet, Mobile Money et liens de paiement ASACI."
        actions={
          <Button variant="outline" onClick={exportCsv}>
            <Download className="h-4 w-4" />
            Exporter CSV
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Total encaissé" value={formatFCFA(total)} sub={`${paiements.length} transactions validées`} icon={Wallet} accent="emerald" />
        <StatCard label="Dont Mobile Money" value={formatFCFA(mobile)} sub="Wave · Orange Money · MTN MoMo" icon={Wallet} accent="gold" />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Référence</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Client / Police</th>
                <th className="px-6 py-3">Mode</th>
                <th className="px-6 py-3 text-right">Montant</th>
                <th className="px-6 py-3">Agence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paiements.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-900">{p.reference}</td>
                  <td className="px-6 py-3.5 text-slate-600">{formatDateFR(p.date_paiement)}</td>
                  <td className="px-6 py-3.5">
                    <div className="font-medium text-slate-900">{p.client_nom}</div>
                    <div className="font-mono text-xs text-slate-400">{p.numero_police}</div>
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge variant="info">{MODES_PAIEMENT.find((m) => m.value === p.mode)?.label || p.mode}</Badge>
                  </td>
                  <td className="num px-6 py-3.5 text-right font-bold text-emerald-700">{formatFCFA(p.montant)}</td>
                  <td className="px-6 py-3.5 text-slate-500">{p.agence_nom || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
