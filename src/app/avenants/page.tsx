"use client";

import React, { useState } from "react";
import { CheckCircle2, CreditCard, FileDiff, Plus } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { libelleAvenant, TYPES_AVENANT_ASACI } from "@/lib/options";
import { formatDateFR, formatFCFA } from "@/lib/format";
import type { AvenantType } from "@/lib/types";
import { Badge, Button, Card, Modal, PageHeader } from "@/components/ui/primitives";

export default function AvenantsPage() {
  const { avenants, polices, addAvenant, updateAvenantStatut, addAuditLog } = useStore();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const [policeId, setPoliceId] = useState(polices[0]?.id || "");
  const [typeAvenant, setTypeAvenant] = useState<AvenantType>("renouvellement");
  const [motif, setMotif] = useState("Demande du souscripteur");
  const [dateEffet, setDateEffet] = useState(new Date().toISOString().slice(0, 10));
  const [observation, setObservation] = useState("");

  const selectedTypeMeta = TYPES_AVENANT_ASACI.find((t) => t.value === typeAvenant);

  async function coterAvenant(e: React.FormEvent) {
    e.preventDefault();
    const pol = polices.find((p) => p.id === policeId);
    if (!pol) return;
    setBusy(true);
    try {
      const res = await fetch("/api/asaci", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "coter_avenant",
          payload: {
            contractId: pol.asaci_contract_id || pol.numero,
            type_avenant: typeAvenant,
            prime_base: pol.prime_totale,
            date_effet: dateEffet,
            motif,
          },
        }),
      });
      const json = await res.json();
      addAuditLog({
        mode: json.mode || "simulator",
        methode: "PATCH",
        chemin: `/provider/contracts/${pol.asaci_contract_id || pol.numero}/endorsements`,
        statut_http: json.status || 200,
        succes: Boolean(json.ok),
        latence_ms: json.latencyMs || 140,
      });

      if (json.ok && json.data) {
        addAvenant({
          police_id: pol.id,
          police_numero: pol.numero,
          client_nom: pol.client_nom,
          immatriculation: pol.immatriculation,
          compagnie: pol.compagnie,
          type_avenant: typeAvenant,
          motif_code: selectedTypeMeta?.codeApi || "MODIFICATION",
          motif_libelle: motif,
          date_effet: dateEffet,
          prime_nette: json.data.primeNette || 0,
          taxes: json.data.taxes || 0,
          prime_totale: json.data.primeTotale || 0,
          statut: json.data.primeTotale > 0 ? "cote" : "emis",
          asaci_endorsement_id: json.data.endorsementId,
          asaci_payment_url: json.data.paymentUrl,
          observation,
        });
        toast.success(
          json.data.primeTotale > 0
            ? `Avenant coté (${formatFCFA(json.data.primeTotale)}) — Prêt au paiement.`
            : "Avenant sans complément de prime émis immédiatement !"
        );
        setOpen(false);
        setObservation("");
      }
    } finally {
      setBusy(false);
    }
  }

  async function payerAvenant(id: string, endorsementId?: string) {
    const res = await fetch("/api/asaci", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "payer_avenant", payload: { endorsementId: endorsementId || id } }),
    });
    const json = await res.json();
    addAuditLog({
      mode: json.mode || "simulator",
      methode: "POST",
      chemin: `/provider/endorsements/${endorsementId || id}/pay`,
      statut_http: json.status || 200,
      succes: Boolean(json.ok),
      latence_ms: json.latencyMs || 110,
    });
    if (json.ok) {
      updateAvenantStatut(id, "emis");
      toast.success("Avenant payé et attestation rééditée via ASACI Centurion !");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Avenants ASACI Centurion"
        description="Cycle complet des 14 types d'avenants Centurion : cotation PATCH, paiement, ristournes et réédition d'attestation."
        actions={
          <Button variant="gold" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Coter un avenant
          </Button>
        }
      />

      {/* Catalogue rapide des 14 types */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TYPES_AVENANT_ASACI.slice(0, 8).map((t) => (
          <Card key={t.value} className="p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-900">{t.label}</p>
              <Badge variant={t.avecRistourne ? "info" : t.avecPrime ? "gold" : "neutral"}>
                {t.avecRistourne ? "Ristourne" : t.avecPrime ? "Prime" : "Sans frais"}
              </Badge>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">{t.description}</p>
          </Card>
        ))}
      </div>

      {/* Liste des avenants */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">Historique & avenants en cours</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">N° Avenant</th>
                <th className="px-6 py-3">Police / Client</th>
                <th className="px-6 py-3">Type & Motif</th>
                <th className="px-6 py-3">Effet</th>
                <th className="px-6 py-3 text-right">Impact Prime</th>
                <th className="px-6 py-3">Statut</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {avenants.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5">
                    <div className="font-mono text-xs font-bold text-slate-900">{a.numero}</div>
                    <div className="font-mono text-[11px] text-[#9a7813]">{a.asaci_endorsement_id || "Local"}</div>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="font-medium text-slate-900">{a.client_nom}</div>
                    <div className="font-mono text-xs text-slate-500">{a.police_numero} · {a.immatriculation}</div>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="font-medium text-slate-800">{libelleAvenant(a.type_avenant)}</div>
                    <div className="text-xs text-slate-500">{a.motif_libelle}</div>
                  </td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">{formatDateFR(a.date_effet)}</td>
                  <td className={`num px-6 py-3.5 text-right font-bold ${a.prime_totale < 0 ? "text-sky-700" : "text-slate-900"}`}>
                    {a.prime_totale === 0 ? "Sans frais" : formatFCFA(a.prime_totale)}
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge variant={a.statut === "emis" ? "success" : a.statut === "cote" ? "gold" : "neutral"}>
                      {a.statut === "emis" ? "Émis" : a.statut === "cote" ? "Coté (à payer)" : a.statut}
                    </Badge>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    {a.statut === "cote" ? (
                      <Button size="sm" variant="gold" onClick={() => payerAvenant(a.id, a.asaci_endorsement_id)}>
                        <CreditCard className="h-3.5 w-3.5" />
                        Payer & Émettre
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Actif
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Coter un nouvel avenant ASACI"
        subtitle="Appel PATCH /provider/contracts/{id}/endorsements"
      >
        <form onSubmit={coterAvenant} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-600">Police concernée</label>
            <select value={policeId} onChange={(e) => setPoliceId(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {polices.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.numero} — {p.client_nom} ({p.immatriculation})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Type d&apos;avenant Centurion</label>
            <select value={typeAvenant} onChange={(e) => setTypeAvenant(e.target.value as AvenantType)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {TYPES_AVENANT_ASACI.map((t) => (
                <option key={t.value} value={t.value}>{t.label} ({t.codeApi})</option>
              ))}
            </select>
            {selectedTypeMeta && <p className="mt-1 text-xs text-slate-500">{selectedTypeMeta.description}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-600">Date d&apos;effet</label>
              <input type="date" value={dateEffet} onChange={(e) => setDateEffet(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Motif</label>
              <input required value={motif} onChange={(e) => setMotif(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Observation / Détails (ex. nouvelle immatriculation, véhicule ajouté)</label>
            <textarea rows={2} value={observation} onChange={(e) => setObservation(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" variant="gold" disabled={busy}>
              <FileDiff className="h-4 w-4" />
              {busy ? "Cotation en cours..." : "Coter via ASACI"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
