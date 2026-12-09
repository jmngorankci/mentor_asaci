"use client";

import React, { useState } from "react";
import { BellRing, CheckCircle2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { formatDateFR, formatFCFA } from "@/lib/format";
import { MODES_PAIEMENT } from "@/lib/options";
import type { Paiement } from "@/lib/types";
import { Badge, Button, Card, Modal, PageHeader } from "@/components/ui/primitives";

export default function EcheancesPage() {
  const { echeances, encaisserEcheance, relancerEcheance } = useStore();
  const [filter, setFilter] = useState<"all" | "a_payer" | "en_retard" | "paye">("all");
  const [payingId, setPayingId] = useState<string | null>(null);
  const [mode, setMode] = useState<Paiement["mode"]>("wave");
  const [tel, setTel] = useState("+225 ");

  const list = echeances.filter((e) => filter === "all" || e.statut === filter);

  function confirmerEncaissement(e: React.FormEvent) {
    e.preventDefault();
    if (!payingId) return;
    const p = encaisserEcheance(payingId, mode, tel);
    if (p) {
      toast.success(`Encaissement ${p.reference} validé (${formatFCFA(p.montant)}).`);
    }
    setPayingId(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Échéances & Relances"
        description="Suivi des quittances à échoir, relances clients et encaissement multi-canaux."
      />

      <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
        {[
          { id: "all", label: `Toutes (${echeances.length})` },
          { id: "en_retard", label: `En retard (${echeances.filter((e) => e.statut === "en_retard").length})` },
          { id: "a_payer", label: `À payer (${echeances.filter((e) => e.statut === "a_payer").length})` },
          { id: "paye", label: `Payées (${echeances.filter((e) => e.statut === "paye").length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id as typeof filter)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              filter === t.id ? "bg-[#0f172a] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Quittance / Police</th>
                <th className="px-6 py-3">Client</th>
                <th className="px-6 py-3">Date échéance</th>
                <th className="px-6 py-3 text-right">Montant</th>
                <th className="px-6 py-3">Statut / Relances</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5">
                    <div className="font-mono text-xs font-bold text-slate-900">{e.numero_quittance}</div>
                    <div className="font-mono text-[11px] text-slate-400">{e.numero_police} · {e.immatriculation}</div>
                  </td>
                  <td className="px-6 py-3.5 font-medium text-slate-900">{e.client_nom}</td>
                  <td className="px-6 py-3.5 text-slate-600">{formatDateFR(e.date_echeance)}</td>
                  <td className="num px-6 py-3.5 text-right font-bold text-slate-900">{formatFCFA(e.montant)}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-2">
                      <Badge variant={e.statut === "paye" ? "success" : e.statut === "en_retard" ? "danger" : "warning"}>
                        {e.statut === "paye" ? "Payée" : e.statut === "en_retard" ? "En retard" : "À payer"}
                      </Badge>
                      {e.relances > 0 && <span className="text-[11px] text-slate-400">{e.relances} relance(s)</span>}
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    {e.statut !== "paye" ? (
                      <div className="flex justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            relancerEcheance(e.id);
                            toast.success(`Relance WhatsApp/SMS enregistrée pour ${e.client_nom}.`);
                          }}
                        >
                          <BellRing className="h-3.5 w-3.5" />
                          Relancer
                        </Button>
                        <Button
                          size="sm"
                          variant="gold"
                          onClick={() => {
                            setPayingId(e.id);
                            setTel(e.client_telephone || "+225 ");
                          }}
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          Encaisser
                        </Button>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Réglée
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={Boolean(payingId)} onClose={() => setPayingId(null)} title="Enregistrer un encaissement">
        <form onSubmit={confirmerEncaissement} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-600">Mode de règlement</label>
            <select value={mode} onChange={(e) => setMode(e.target.value as Paiement["mode"])} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {MODES_PAIEMENT.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Téléphone Mobile Money / Référence</label>
            <input value={tel} onChange={(e) => setTel(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPayingId(null)}>Annuler</Button>
            <Button type="submit" variant="gold">Valider le paiement</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
