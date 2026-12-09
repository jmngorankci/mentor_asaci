"use client";

import React, { useState } from "react";
import { Car, CheckCircle2, ShieldCheck, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { formatDateFR, formatFCFA } from "@/lib/format";
import { libelleFormule } from "@/lib/options";
import type { Paiement } from "@/lib/types";
import { Badge, Button, Card, Modal, PageHeader } from "@/components/ui/primitives";

export default function EspaceClientPage() {
  const { polices, attestations, echeances, encaisserEcheance } = useStore();
  const [payingId, setPayingId] = useState<string | null>(null);
  const [operateur, setOperateur] = useState<Paiement["mode"]>("wave");
  const [tel, setTel] = useState("+225 07 09 45 67 89");

  const mesPolices = polices.slice(0, 2);
  const mesAttestations = attestations.slice(0, 2);
  const mesEcheances = echeances.filter((e) => mesPolices.some((p) => p.id === e.police_id));

  function payerMobile(e: React.FormEvent) {
    e.preventDefault();
    if (!payingId) return;
    const p = encaisserEcheance(payingId, operateur, tel);
    if (p) {
      toast.success(`Paiement Mobile Money confirmé ! Référence : ${p.reference}`);
    }
    setPayingId(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Espace Client MENTOR COURTAGE"
        description="Consultez vos contrats actifs, téléchargez vos attestations digitales ASACI et réglez vos primes par Mobile Money."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <Car className="h-5 w-5 text-[#a58112]" />
            <h2 className="text-base font-bold text-slate-900">Mes polices actives</h2>
          </div>
          <div className="space-y-3">
            {mesPolices.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-200/80 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-mono text-xs font-bold text-slate-900">{p.numero}</p>
                    <p className="text-sm font-semibold text-slate-800">{p.immatriculation} · {p.compagnie}</p>
                    <p className="text-xs text-slate-500">{libelleFormule(p.formule)}</p>
                  </div>
                  <Badge variant="success">Actif</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-500">
                  <span>Échéance : {formatDateFR(p.date_echeance)}</span>
                  <strong className="num text-slate-900">{formatFCFA(p.prime_totale)}</strong>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#a58112]" />
            <h2 className="text-base font-bold text-slate-900">Mes attestations digitales ASACI</h2>
          </div>
          <div className="space-y-3">
            {mesAttestations.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-xl border border-[#e7d188]/70 bg-[#fdf8e7]/40 p-4">
                <div>
                  <p className="font-mono text-xs font-bold text-slate-900">{a.numero}</p>
                  <p className="text-xs text-slate-600">{a.immatriculation} · Valide jusqu&apos;au {formatDateFR(a.date_fin)}</p>
                </div>
                <Button size="sm" variant="gold" onClick={() => toast.success(`Attestation ${a.numero} prête (QR vérifié ASACI).`)}>
                  Télécharger
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">Mes échéances & paiements Mobile Money</h2>
        </div>
        <div className="divide-y divide-slate-100">
          {mesEcheances.map((e) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
              <div>
                <p className="font-mono text-xs font-bold text-slate-900">{e.numero_quittance}</p>
                <p className="text-xs text-slate-500">Police {e.numero_police} · Échéance {formatDateFR(e.date_echeance)}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="num text-sm font-bold text-slate-900">{formatFCFA(e.montant)}</span>
                {e.statut === "paye" ? (
                  <Badge variant="success"><CheckCircle2 className="h-3 w-3" /> Payée</Badge>
                ) : (
                  <Button size="sm" variant="gold" onClick={() => setPayingId(e.id)}>
                    <Smartphone className="h-3.5 w-3.5" />
                    Payer Mobile Money
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={Boolean(payingId)} onClose={() => setPayingId(null)} title="Paiement Mobile Money (Côte d'Ivoire)">
        <form onSubmit={payerMobile} className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "wave", label: "Wave" },
              { id: "orange", label: "Orange Money" },
              { id: "mtn", label: "MTN MoMo" },
            ].map((op) => (
              <button
                type="button"
                key={op.id}
                onClick={() => setOperateur(op.id as Paiement["mode"])}
                className={`rounded-xl border px-3 py-3 text-xs font-semibold transition-colors cursor-pointer ${
                  operateur === op.id ? "border-[#c9a227] bg-[#fdf8e7] text-slate-900" : "border-slate-200 text-slate-600"
                }`}
              >
                {op.label}
              </button>
            ))}
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Numéro Mobile Money</label>
            <input required value={tel} onChange={(e) => setTel(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPayingId(null)}>Annuler</Button>
            <Button type="submit" variant="gold">Confirmer le règlement</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
