"use client";

import React, { useState } from "react";
import { CheckCircle2, ExternalLink, Send, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { formatDateFR } from "@/lib/format";
import { Badge, Button, Card, Modal, PageHeader } from "@/components/ui/primitives";

export default function AttestationsPage() {
  const { attestations, marquerAttestationEnvoyee } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [canal, setCanal] = useState("WhatsApp");
  const [telephone, setTelephone] = useState("+225 07 09 45 67 89");

  function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    marquerAttestationEnvoyee(selectedId, canal, telephone);
    toast.success(`Attestation digitale transmise via ${canal}.`);
    setSelectedId(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attestations digitales ASACI"
        description="Suivi des attestations émises via Centurion, lien de vérification officiel et transmission client."
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">N° Attestation</th>
                <th className="px-6 py-3">Client / Véhicule</th>
                <th className="px-6 py-3">Validité</th>
                <th className="px-6 py-3">Source</th>
                <th className="px-6 py-3">Statut</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {attestations.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-900">
                      <ShieldCheck className="h-4 w-4 text-[#a58112]" />
                      {a.numero}
                    </div>
                    <div className="text-[11px] text-slate-400">{a.police_numero}</div>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="font-medium text-slate-900">{a.client_nom}</div>
                    <div className="font-mono text-xs text-slate-500">{a.immatriculation}</div>
                  </td>
                  <td className="px-6 py-3.5 text-xs text-slate-600">
                    {formatDateFR(a.date_debut)} → {formatDateFR(a.date_fin)}
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge variant={a.source === "cabinet" ? "neutral" : "gold"}>
                      {a.source === "asaci" ? "ASACI Live" : a.source === "asaci_simulateur" ? "ASACI Sim." : "Cabinet"}
                    </Badge>
                  </td>
                  <td className="px-6 py-3.5">
                    {a.statut === "envoyee" ? (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" /> Envoyée ({a.canal})
                      </Badge>
                    ) : (
                      <Badge variant="warning">À transmettre</Badge>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <div className="flex justify-end gap-1.5">
                      {a.url_verification && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toast.info(`Lien de vérification : ${a.url_verification}`)}
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Vérifier
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setSelectedId(a.id);
                          setTelephone(a.telephone || "+225 07 00 00 00 00");
                        }}
                      >
                        <Send className="h-3.5 w-3.5" />
                        Envoyer
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={Boolean(selectedId)} onClose={() => setSelectedId(null)} title="Transmettre l'attestation digitale">
        <form onSubmit={envoyer} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-slate-600">Canal d&apos;envoi</label>
            <select value={canal} onChange={(e) => setCanal(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="WhatsApp">WhatsApp</option>
              <option value="SMS">SMS</option>
              <option value="E-mail">E-mail (PDF + QR Code)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Destinataire (Téléphone / E-mail)</label>
            <input required value={telephone} onChange={(e) => setTelephone(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setSelectedId(null)}>Annuler</Button>
            <Button type="submit" variant="gold">Confirmer l&apos;envoi</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
