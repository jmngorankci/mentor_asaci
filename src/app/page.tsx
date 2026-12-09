"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  Car,
  Coins,
  FileDiff,
  Landmark,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useStore } from "@/lib/store";
import { formatDateFR, formatFCFA } from "@/lib/format";
import { PRODUCTION_MENSUELLE } from "@/lib/demo-data";
import { Badge, Button, Card, PageHeader, StatCard } from "@/components/ui/primitives";

export default function DashboardPage() {
  const { polices, echeances, paiements, attestations, avenants, commissions, user, dbStatus } = useStore();

  const totalPrimes = polices.reduce((s, p) => s + p.prime_totale, 0);
  const totalEncaisse = paiements.reduce((s, p) => s + p.montant, 0);
  const impayees = echeances.filter((e) => e.statut === "en_retard");
  const montantImpaye = impayees.reduce((s, e) => s + e.montant, 0);
  const soldeCommissions = commissions.reduce((s, c) => s + c.montant, 0);

  // Calcul dynamique du graphique sur les 6 derniers mois depuis les vraies polices en mode Supabase Live
  const chartData = React.useMemo(() => {
    if (dbStatus !== "supabase_live") return PRODUCTION_MENSUELLE;
    const moisNoms = ["Jan.", "Fév.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];
    const now = new Date();
    return Array.from({ length: 6 }).map((_, idx) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - idx), 1);
      const y = d.getFullYear();
      const m = d.getMonth();
      const polsMois = polices.filter((p) => {
        const pd = new Date(p.date_effet);
        return pd.getFullYear() === y && pd.getMonth() === m;
      });
      const primes = polsMois.reduce((s, p) => s + p.prime_totale, 0);
      const comm = polsMois.reduce((s, p) => s + Math.round((p.prime_totale * p.commission_taux) / 100), 0);
      return { mois: moisNoms[m], primes, commissions: comm };
    });
  }, [dbStatus, polices]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Bonjour, ${user.full_name.split(" ")[0]}`}
        description="Vue consolidée de votre production courtage, encaissements et flux ASACI Centurion v1.0."
        actions={
          <>
            <Link href="/avenants">
              <Button variant="outline">
                <FileDiff className="h-4 w-4" />
                Nouvel avenant
              </Button>
            </Link>
            <Link href="/asaci">
              <Button variant="gold">
                <Landmark className="h-4 w-4" />
                Souscription ASACI
              </Button>
            </Link>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Production portefeuille"
          value={formatFCFA(totalPrimes)}
          sub={`${polices.filter((p) => p.statut === "actif").length} polices actives`}
          icon={TrendingUp}
          accent="navy"
        />
        <StatCard
          label="Encaissements validés"
          value={formatFCFA(totalEncaisse)}
          sub={`${paiements.length} règlements enregistrés`}
          icon={Wallet}
          accent="emerald"
        />
        <StatCard
          label="Solde commissions ASACI"
          value={formatFCFA(Math.max(0, soldeCommissions))}
          sub="Disponible au reversement"
          icon={Coins}
          accent="gold"
        />
        <StatCard
          label="Échéances en retard"
          value={formatFCFA(montantImpaye)}
          sub={`${impayees.length} quittance(s) à relancer`}
          icon={AlertTriangle}
          accent="red"
        />
      </div>

      {/* Chart + Alerts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Évolution production & commissions</h2>
              <p className="text-xs text-slate-500">6 derniers mois (FCFA)</p>
            </div>
            <Badge variant="gold">ASACI + Cabinet</Badge>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="primesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f172a" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#0f172a" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="commGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#c9a227" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#c9a227" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="mois" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(v / 1000000)}M`}
                />
                <Tooltip
                  formatter={(value: number) => formatFCFA(value)}
                  contentStyle={{ borderRadius: "12px", borderColor: "#e2e8f0", fontSize: "12px" }}
                />
                <Area type="monotone" dataKey="primes" name="Primes émises" stroke="#0f172a" strokeWidth={2.2} fill="url(#primesGrad)" />
                <Area type="monotone" dataKey="commissions" name="Commissions" stroke="#c9a227" strokeWidth={2.2} fill="url(#commGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-bold text-slate-900">Actions & alertes prioritaires</h2>
          <p className="mt-0.5 text-xs text-slate-500">Suivi opérationnel temps réel</p>

          <div className="mt-4 space-y-3">
            <Link href="/attestations" className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:bg-slate-100/80">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#a58112]" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {attestations.filter((a) => a.statut === "emise").length} attestation(s) à transmettre
                </p>
                <p className="text-xs text-slate-500">Envoi WhatsApp / SMS / e-mail client</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link href="/avenants" className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:bg-slate-100/80">
              <FileDiff className="mt-0.5 h-4 w-4 shrink-0 text-slate-700" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {avenants.filter((a) => a.statut !== "emis").length} avenant(s) ASACI en cours
                </p>
                <p className="text-xs text-slate-500">Cotation, paiement ou validation en attente</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </Link>

            <Link href="/echeances" className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/50 p-3.5 transition-colors hover:bg-red-50">
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-red-900">{impayees.length} quittance(s) en retard</p>
                <p className="text-xs text-red-700/80">Cumul : {formatFCFA(montantImpaye)}</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-red-400" />
            </Link>

            <Link href="/polices" className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:bg-slate-100/80">
              <Car className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">{polices.length} polices suivies</p>
                <p className="text-xs text-slate-500">Renouvellements & incorporations flottes</p>
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400" />
            </Link>
          </div>
        </Card>
      </div>

      {/* Upcoming deadlines */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Échéances prioritaires</h2>
            <p className="text-xs text-slate-500">Quittances à encaisser ou relancer</p>
          </div>
          <Link href="/echeances">
            <Button variant="outline" size="sm">Tout voir</Button>
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Client</th>
                <th className="px-6 py-3">Police / Immat.</th>
                <th className="px-6 py-3">Échéance</th>
                <th className="px-6 py-3 text-right">Montant</th>
                <th className="px-6 py-3">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {echeances.filter((e) => e.statut !== "paye").slice(0, 5).map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-3.5 font-medium text-slate-900">{e.client_nom}</td>
                  <td className="px-6 py-3.5 text-slate-600">
                    <span className="font-mono text-xs">{e.numero_police}</span> · {e.immatriculation}
                  </td>
                  <td className="px-6 py-3.5 text-slate-600">{formatDateFR(e.date_echeance)}</td>
                  <td className="num px-6 py-3.5 text-right font-semibold text-slate-900">{formatFCFA(e.montant)}</td>
                  <td className="px-6 py-3.5">
                    <Badge variant={e.statut === "en_retard" ? "danger" : "warning"}>
                      {e.statut === "en_retard" ? "En retard" : "À payer"}
                    </Badge>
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
