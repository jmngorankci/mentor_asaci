"use client";

import React, { useState } from "react";
import { ArrowDownToLine, Building2, CheckCircle2, Coins, KeyRound, Link2 } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { formatDateFR, formatFCFA } from "@/lib/format";
import { Badge, Button, Card, Modal, PageHeader, StatCard } from "@/components/ui/primitives";

export default function CommissionsPage() {
  const { commissions, compagnies, addCommissionOp, updateCompagnie, addAuditLog } = useStore();
  const [openWithdraw, setOpenWithdraw] = useState(false);
  const [montant, setMontant] = useState(100000);
  const [moyen, setMoyen] = useState("Virement SGBCI •••• 4892");

  const disponible = commissions.reduce((s, c) => s + c.montant, 0);
  const totalGagne = commissions.filter((c) => c.type_operation === "commission").reduce((s, c) => s + c.montant, 0);
  const totalRetire = Math.abs(commissions.filter((c) => c.type_operation === "retrait").reduce((s, c) => s + c.montant, 0));

  async function retirer(e: React.FormEvent) {
    e.preventDefault();
    if (montant <= 0 || montant > disponible) {
      toast.error("Montant supérieur au solde disponible.");
      return;
    }
    const res = await fetch("/api/asaci", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "retirer_commissions", payload: { montant, moyen } }),
    });
    const json = await res.json();
    addAuditLog({
      mode: json.mode || "simulator",
      methode: "POST",
      chemin: "/provider/commissions/withdrawals",
      statut_http: json.status || 200,
      succes: Boolean(json.ok),
      latence_ms: json.latencyMs || 130,
    });

    addCommissionOp({
      compagnie_nom: "Portefeuille ASACI",
      montant: -montant,
      statut: "en_cours",
      type_operation: "retrait",
      moyen_reversement: moyen,
      reference: `WDR-ASACI-${Date.now().toString().slice(-5)}`,
      date_operation: new Date().toISOString().slice(0, 10),
    });
    toast.success(`Demande de retrait de ${formatFCFA(montant)} transmise à ASACI.`);
    setOpenWithdraw(false);
  }

  async function accepterPartenariat(id: string, companyId?: string) {
    await fetch("/api/asaci", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "accepter_invitation", payload: { companyId } }),
    });
    updateCompagnie(id, { asaci_partenariat_statut: "actif", asaci_api_key_configured: true });
    toast.success("Invitation de partenariat compagnie acceptée et clé activée !");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commissions ASACI & Partenariats Compagnies"
        description="Gestion du portefeuille commissions Centurion, reversements et rattachements compagnies."
        actions={
          <Button variant="gold" onClick={() => setOpenWithdraw(true)}>
            <ArrowDownToLine className="h-4 w-4" />
            Retirer des commissions
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Solde disponible ASACI" value={formatFCFA(Math.max(0, disponible))} sub="Prêt au reversement" icon={Coins} accent="gold" />
        <StatCard label="Commissions cumulées" value={formatFCFA(totalGagne)} sub="Production courtage" icon={Building2} accent="navy" />
        <StatCard label="Total reversé" value={formatFCFA(totalRetire)} sub="Virements & Mobile Money" icon={ArrowDownToLine} accent="emerald" />
      </div>

      {/* Partenariats Compagnies */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">Partenariats Compagnies & Clés API</h2>
          <p className="text-xs text-slate-500">Gestion des liens courtier–compagnie (`/provider/lnk-broker-companies` & `/provider/companies/keys`)</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Compagnie</th>
                <th className="px-6 py-3">Lien Centurion</th>
                <th className="px-6 py-3 text-right">Taux Comm.</th>
                <th className="px-6 py-3">Clé Compagnie</th>
                <th className="px-6 py-3">Statut</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {compagnies.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-semibold text-slate-900">{c.nom}</td>
                  <td className="px-6 py-3.5 font-mono text-xs text-slate-500">{c.asaci_company_broker_id || "—"}</td>
                  <td className="num px-6 py-3.5 text-right font-semibold text-slate-900">{c.taux_commission}%</td>
                  <td className="px-6 py-3.5">
                    {c.asaci_api_key_configured ? (
                      <Badge variant="success"><KeyRound className="h-3 w-3" /> Configurée</Badge>
                    ) : (
                      <Badge variant="warning">Non configurée</Badge>
                    )}
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge variant={c.asaci_partenariat_statut === "actif" ? "success" : "gold"}>
                      {c.asaci_partenariat_statut === "actif" ? "Actif" : "Invitation reçue"}
                    </Badge>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    {c.asaci_partenariat_statut !== "actif" ? (
                      <Button size="sm" variant="gold" onClick={() => accepterPartenariat(c.id, c.asaci_company_id)}>
                        <Link2 className="h-3.5 w-3.5" />
                        Accepter & Activer
                      </Button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Connectée
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Historique mouvements */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">Mouvements du portefeuille commissions</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Référence</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Origine / Moyen</th>
                <th className="px-6 py-3 text-right">Montant</th>
                <th className="px-6 py-3">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {commissions.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-900">{c.reference}</td>
                  <td className="px-6 py-3.5 text-slate-600">{formatDateFR(c.date_operation)}</td>
                  <td className="px-6 py-3.5 text-slate-700">
                    {c.type_operation === "retrait" ? `Retrait → ${c.moyen_reversement}` : `${c.compagnie_nom} (${c.police_numero || "Production"})`}
                  </td>
                  <td className={`num px-6 py-3.5 text-right font-bold ${c.montant < 0 ? "text-slate-700" : "text-emerald-700"}`}>
                    {c.montant > 0 ? `+${formatFCFA(c.montant)}` : formatFCFA(c.montant)}
                  </td>
                  <td className="px-6 py-3.5">
                    <Badge variant={c.statut === "disponible" ? "gold" : c.statut === "retire" ? "success" : "info"}>
                      {c.statut}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={openWithdraw} onClose={() => setOpenWithdraw(false)} title="Demander un retrait de commissions">
        <form onSubmit={retirer} className="space-y-4">
          <p className="text-xs text-slate-500">Solde disponible actuel : <strong className="num text-slate-900">{formatFCFA(Math.max(0, disponible))}</strong></p>
          <div>
            <label className="text-xs font-medium text-slate-600">Montant à retirer (FCFA)</label>
            <input type="number" min={10000} step={5000} value={montant} onChange={(e) => setMontant(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Moyen de reversement</label>
            <select value={moyen} onChange={(e) => setMoyen(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="Virement SGBCI •••• 4892">Virement bancaire SGBCI •••• 4892</option>
              <option value="Virement NSIA Banque •••• 1104">Virement NSIA Banque •••• 1104</option>
              <option value="Wave Business +225 07 07 10 20 30">Wave Business (+225 07 07 10 20 30)</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpenWithdraw(false)}>Annuler</Button>
            <Button type="submit" variant="gold">Confirmer le retrait</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
