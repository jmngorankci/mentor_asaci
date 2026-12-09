"use client";

import React, { useState } from "react";
import { ArrowRightCircle, Calculator, CheckCircle2, Plus } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { DUREES_ASACI, FORMULES, libelleFormule } from "@/lib/options";
import { formatDateFR, formatFCFA } from "@/lib/format";
import { Badge, Button, Card, Modal, PageHeader } from "@/components/ui/primitives";

export default function DevisPage() {
  const { devis, clients, vehicules, compagnies, apporteurs, addDevis, convertirDevisEnPolice, addAuditLog, user } = useStore();
  const [openNew, setOpenNew] = useState(false);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [fractionnement, setFractionnement] = useState<"comptant" | "semestriel" | "trimestriel">("comptant");

  const [form, setForm] = useState({
    client_id: clients[0]?.id || "",
    vehicule_id: vehicules[0]?.id || "",
    compagnie: compagnies[0]?.nom || "NSIA Assurances",
    apporteur_id: "",
    formule: "tiers_etendu",
    duree_mois: 12,
    bonus_pourcentage: 10,
    reduction_pourcentage: 0,
  });

  const [simResult, setSimResult] = useState<{
    primeNette: number;
    accessoires: number;
    taxes: number;
    primeTotale: number;
    decomposition: { code: string; label: string; montant: number }[];
  } | null>(null);
  const [simulating, setSimulating] = useState(false);

  async function simuler() {
    setSimulating(true);
    try {
      const veh = vehicules.find((v) => v.id === form.vehicule_id);
      const res = await fetch("/api/asaci", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "simuler_prime",
          payload: {
            puissance_fiscale: veh?.puissance_fiscale || 9,
            valeur_neuve: veh?.valeur_neuve || 15000000,
            annee: veh?.annee || 2022,
            formule: form.formule,
            duree_mois: form.duree_mois,
            bonus_pourcentage: form.bonus_pourcentage,
            reduction_pourcentage: form.reduction_pourcentage,
          },
        }),
      });
      const json = await res.json();
      addAuditLog({
        mode: json.mode || "simulator",
        methode: "POST",
        chemin: "/provider/pricing/calculate",
        statut_http: json.status || 200,
        succes: json.ok,
        latence_ms: json.latencyMs || 110,
      });
      if (json.ok && json.data) {
        setSimResult(json.data);
        toast.success("Tarification calculée via le moteur ASACI Centurion.");
      }
    } finally {
      setSimulating(false);
    }
  }

  function enregistrerDevis() {
    const cl = clients.find((c) => c.id === form.client_id);
    const veh = vehicules.find((v) => v.id === form.vehicule_id);
    const app = apporteurs.find((a) => a.id === form.apporteur_id);
    if (!cl || !veh || !simResult) {
      toast.error("Lancez d'abord le calcul de prime.");
      return;
    }
    const fObj = FORMULES.find((f) => f.value === form.formule);
    const valid = new Date();
    valid.setDate(valid.getDate() + 15);

    addDevis({
      client_id: cl.id,
      client_nom: cl.nom_complet,
      client_email: cl.email,
      client_telephone: cl.telephone,
      apporteur_id: app?.id,
      apporteur_nom: app?.nom_complet,
      vehicule_id: veh.id,
      immatriculation: veh.immatriculation,
      compagnie: form.compagnie,
      formule: form.formule,
      duree_mois: form.duree_mois,
      duration_code: `${form.duree_mois}M`,
      prime_nette: simResult.primeNette,
      taxes: simResult.taxes,
      accessoires: simResult.accessoires,
      prime_totale: simResult.primeTotale,
      garanties: fObj ? [...fObj.garanties] : [],
      bonus_pourcentage: form.bonus_pourcentage,
      reduction_pourcentage: form.reduction_pourcentage,
      source_tarif: "asaci_simulateur",
      statut: "envoye",
      date_validite: valid.toISOString().slice(0, 10),
      agence_nom: user.agence_nom || "Abidjan Plateau",
    });
    toast.success("Devis enregistré et prêt à être converti en police.");
    setOpenNew(false);
    setSimResult(null);
  }

  function handleConvert() {
    if (!convertingId) return;
    const pol = convertirDevisEnPolice(convertingId, fractionnement);
    if (pol) {
      toast.success(`Police ${pol.numero} émise avec échéances et attestation digitale !`);
    }
    setConvertingId(null);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Devis & Tarification"
        description="Simulation dynamique des primes, bonus/réductions et conversion en police en un clic."
        actions={
          <Button variant="gold" onClick={() => setOpenNew(true)}>
            <Plus className="h-4 w-4" />
            Nouveau devis
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">N° Devis</th>
                <th className="px-6 py-3">Client / Véhicule</th>
                <th className="px-6 py-3">Compagnie & Formule</th>
                <th className="px-6 py-3 text-right">Prime TTC</th>
                <th className="px-6 py-3">Statut</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {devis.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5">
                    <div className="font-mono text-xs font-bold text-slate-900">{d.numero}</div>
                    <div className="text-[11px] text-slate-400">Valide jusqu&apos;au {formatDateFR(d.date_validite)}</div>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="font-medium text-slate-900">{d.client_nom}</div>
                    <div className="font-mono text-xs text-slate-500">{d.immatriculation}</div>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="text-slate-800">{d.compagnie}</div>
                    <div className="text-xs text-slate-500">{libelleFormule(d.formule)} · {d.duree_mois} mois</div>
                  </td>
                  <td className="num px-6 py-3.5 text-right font-bold text-slate-900">{formatFCFA(d.prime_totale)}</td>
                  <td className="px-6 py-3.5">
                    <Badge variant={d.statut === "converti" ? "success" : d.statut === "envoye" ? "gold" : "neutral"}>
                      {d.statut === "converti" ? "Converti" : d.statut}
                    </Badge>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    {d.statut !== "converti" ? (
                      <Button size="sm" variant="primary" onClick={() => setConvertingId(d.id)}>
                        <ArrowRightCircle className="h-3.5 w-3.5" />
                        Convertir
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Émis
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Nouveau Devis */}
      <Modal
        open={openNew}
        onClose={() => setOpenNew(false)}
        title="Simulateur & Création de Devis"
        subtitle="Calcul temps réel via /provider/pricing/calculate (ASACI Centurion)"
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-600">Client</label>
              <select value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {clients.map((c) => <option key={c.id} value={c.id}>{c.nom_complet}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Véhicule</label>
              <select value={form.vehicule_id} onChange={(e) => setForm({ ...form, vehicule_id: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {vehicules.map((v) => <option key={v.id} value={v.id}>{v.immatriculation} — {v.marque} {v.modele}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Compagnie</label>
              <select value={form.compagnie} onChange={(e) => setForm({ ...form, compagnie: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {compagnies.map((c) => <option key={c.id} value={c.nom}>{c.nom}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Apporteur d&apos;affaires (optionnel)</label>
              <select value={form.apporteur_id} onChange={(e) => setForm({ ...form, apporteur_id: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                <option value="">Direct cabinet</option>
                {apporteurs.map((a) => <option key={a.id} value={a.id}>{a.nom_complet}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Formule</label>
              <select value={form.formule} onChange={(e) => setForm({ ...form, formule: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {FORMULES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Durée</label>
              <select value={form.duree_mois} onChange={(e) => setForm({ ...form, duree_mois: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {DUREES_ASACI.map((d) => <option key={d.code} value={d.mois}>{d.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Bonus (%)</label>
              <input type="number" min={0} max={35} value={form.bonus_pourcentage} onChange={(e) => setForm({ ...form, bonus_pourcentage: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Réduction commerciale (%)</label>
              <input type="number" min={0} max={20} value={form.reduction_pourcentage} onChange={(e) => setForm({ ...form, reduction_pourcentage: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="flex justify-end">
            <Button variant="primary" onClick={simuler} disabled={simulating}>
              <Calculator className="h-4 w-4" />
              {simulating ? "Calcul en cours..." : "Calculer la prime"}
            </Button>
          </div>

          {simResult && (
            <div className="rounded-xl border border-[#e7d188] bg-[#fdf8e7]/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9a7813]">Décomposition de la prime</span>
                <span className="num text-xl font-bold text-slate-900">{formatFCFA(simResult.primeTotale)}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs text-slate-600">
                <div>Prime nette : <strong className="num text-slate-900">{formatFCFA(simResult.primeNette)}</strong></div>
                <div>Accessoires : <strong className="num text-slate-900">{formatFCFA(simResult.accessoires)}</strong></div>
                <div>Taxes CIMA : <strong className="num text-slate-900">{formatFCFA(simResult.taxes)}</strong></div>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {simResult.decomposition.map((g) => (
                  <Badge key={g.code} variant="neutral">{g.label}: {formatFCFA(g.montant)}</Badge>
                ))}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setOpenNew(false)}>Annuler</Button>
                <Button variant="gold" onClick={enregistrerDevis}>Enregistrer le devis</Button>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Modal Conversion */}
      <Modal open={Boolean(convertingId)} onClose={() => setConvertingId(null)} title="Convertir le devis en police">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Choisissez le fractionnement de paiement. Les échéances, quittances et l&apos;attestation digitale seront générées automatiquement.
          </p>
          <select value={fractionnement} onChange={(e) => setFractionnement(e.target.value as typeof fractionnement)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
            <option value="comptant">Comptant (1 échéance)</option>
            <option value="semestriel">Semestriel (2 échéances)</option>
            <option value="trimestriel">Trimestriel (4 échéances)</option>
          </select>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConvertingId(null)}>Annuler</Button>
            <Button variant="gold" onClick={handleConvert}>Émettre la police</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
