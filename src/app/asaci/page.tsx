"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Calculator,
  Car,
  CheckCircle2,
  CreditCard,
  FileScan,
  Landmark,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { DUREES_ASACI, ENERGIES, FORMULES } from "@/lib/options";
import { formatFCFA } from "@/lib/format";
import { Badge, Button, Card, PageHeader } from "@/components/ui/primitives";

const STEPS = [
  { num: 1, title: "Partenariat & Parties", icon: UserCheck },
  { num: 2, title: "Véhicules & OCR", icon: Car },
  { num: 3, title: "Garanties & Prime", icon: Calculator },
  { num: 4, title: "Proposition & Paiement", icon: CreditCard },
  { num: 5, title: "Attestation & Docs", icon: ShieldCheck },
];

export default function AsaciSouscriptionPage() {
  const {
    compagnies,
    clients,
    apporteurs,
    addClient,
    addVehicule,
    addDevis,
    convertirDevisEnPolice,
    addAuditLog,
    user,
  } = useStore();

  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);

  // Step 1
  const [compagnieNom, setCompagnieNom] = useState(compagnies[0]?.nom || "NSIA Assurances");
  const [dureeMois, setDureeMois] = useState(12);
  const [souscripteurNom, setSouscripteurNom] = useState(clients[0]?.nom_complet || "Kouassi Aya");
  const [souscripteurTel, setSouscripteurTel] = useState(clients[0]?.telephone || "+225 07 09 45 67 89");
  const [souscripteurPiece, setSouscripteurPiece] = useState(clients[0]?.piece_numero || "CI004829104");
  const [assureDifferent, setAssureDifferent] = useState(false);
  const [assureNom, setAssureNom] = useState("");
  const [apporteurId, setApporteurId] = useState(apporteurs[0]?.id || "");

  // Step 2
  const [immat, setImmat] = useState("DK-4820-CI");
  const [marque, setMarque] = useState("Toyota");
  const [modele, setModele] = useState("Corolla Cross");
  const [chassis, setChassis] = useState("JTMWFREV50D482099");
  const [puissance, setPuissance] = useState(9);
  const [places, setPlaces] = useState(5);
  const [energie, setEnergie] = useState("ESSENCE");
  const [annee, setAnnee] = useState(2023);
  const [valeurNeuve, setValeurNeuve] = useState(22000000);

  // Step 3
  const [formule, setFormule] = useState("tiers_etendu");
  const [bonus, setBonus] = useState(10);
  const [reduction, setReduction] = useState(5);
  const [ageOverride, setAgeOverride] = useState(false);
  const [quote, setQuote] = useState<{
    primeNette: number;
    accessoires: number;
    fga: number;
    taxes: number;
    primeTotale: number;
    ageOverrideRequired?: boolean;
    decomposition: { code: string; label: string; montant: number }[];
  } | null>(null);

  // Step 4 & 5
  const [proposal, setProposal] = useState<{ id: string; reference: string; paymentUrl: string } | null>(null);
  const [emitted, setEmitted] = useState<{ policeNum: string; attestationNum: string; paymentId: string } | null>(null);

  async function callApi(action: string, payload?: Record<string, unknown>) {
    setBusy(true);
    try {
      const res = await fetch("/api/asaci", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, payload }),
      });
      const json = await res.json();
      addAuditLog({
        mode: json.mode || "simulator",
        methode: json.meta?.method || "POST",
        chemin: json.meta?.path || `/api/asaci/${action}`,
        statut_http: json.status || 200,
        succes: Boolean(json.ok),
        latence_ms: json.latencyMs || 120,
        erreur_title: json.problem?.title,
        erreur_detail: json.problem?.detail,
      });
      return json;
    } finally {
      setBusy(false);
    }
  }

  async function scanCni() {
    const res = await callApi("ocr_cni", {});
    if (res.ok && res.data) {
      setSouscripteurNom(res.data.fullName);
      setSouscripteurPiece(res.data.documentNumber);
      toast.success(`OCR Pièce d'identité réussi (confiance ${Math.round(res.data.confidence * 100)}%) — Souscripteur pré-rempli.`);
    }
  }

  async function scanCarteGrise() {
    const res = await callApi("ocr_carte_grise", { immatriculation: immat, marque, modele, puissance_fiscale: puissance, places, energie });
    if (res.ok && res.data) {
      setImmat(res.data.registrationNumber);
      setMarque(res.data.brand);
      setModele(res.data.model);
      setChassis(res.data.chassisNumber);
      setPuissance(res.data.fiscalPower);
      setPlaces(res.data.seats);
      setEnergie(res.data.energy);
      toast.success(`OCR Carte grise réussi — Véhicule ${res.data.registrationNumber} extrait (ID ${res.data.vehicleId}).`);
    }
  }

  async function calculerGaranties() {
    const res = await callApi("simuler_prime", {
      puissance_fiscale: puissance,
      valeur_neuve: valeurNeuve,
      annee,
      formule,
      duree_mois: dureeMois,
      bonus_pourcentage: bonus,
      reduction_pourcentage: reduction,
    });
    if (res.ok && res.data) {
      setQuote(res.data);
      toast.success("Simulation des garanties et décomposition de prime reçues.");
    }
  }

  async function creerProposition() {
    if (!quote) {
      toast.error("Simulez d'abord les garanties.");
      return;
    }
    const res = await callApi("creer_proposition", {
      compagnie: compagnieNom,
      duree_mois: dureeMois,
      immatriculation: immat,
      prime_totale: quote.primeTotale,
    });
    if (res.ok && res.data) {
      setProposal({ id: res.data.id, reference: res.data.reference, paymentUrl: res.data.paymentUrl });
      setStep(4);
      toast.success(`Proposition ASACI ${res.data.reference} créée en statut DRAFT.`);
    }
  }

  async function payerEtEmettre() {
    if (!proposal || !quote) return;
    const res = await callApi("payer_proposition", { contractId: proposal.id });
    if (res.ok && res.data) {
      // Synchronisation directe dans le portefeuille local
      const existingClient = clients.find((c) => c.nom_complet.toLowerCase() === souscripteurNom.toLowerCase());
      const client =
        existingClient ||
        addClient({
          nom_complet: souscripteurNom,
          type_client: "particulier",
          telephone: souscripteurTel,
          piece_type: "CNI",
          piece_numero: souscripteurPiece,
          ville: "Abidjan",
          agence_nom: user.agence_nom || "Abidjan Plateau",
          asaci_subscriber_id: `sub_asaci_${Date.now().toString().slice(-5)}`,
        });

      const veh = addVehicule({
        client_id: client.id,
        client_nom: client.nom_complet,
        immatriculation: immat,
        marque,
        modele,
        categorie: "tourisme",
        usage: "prive",
        energie,
        puissance_fiscale: puissance,
        places,
        valeur_neuve: valeurNeuve,
        annee,
        bonus_malus: bonus,
        chassis,
        asaci_vehicle_id: `veh_asaci_${Date.now().toString().slice(-5)}`,
        actif: true,
      });

      const app = apporteurs.find((a) => a.id === apporteurId);
      const dev = addDevis({
        client_id: client.id,
        client_nom: client.nom_complet,
        client_telephone: client.telephone,
        apporteur_id: app?.id,
        apporteur_nom: app?.nom_complet,
        vehicule_id: veh.id,
        immatriculation: immat,
        compagnie: compagnieNom,
        formule,
        duree_mois: dureeMois,
        duration_code: `${dureeMois}M`,
        prime_nette: quote.primeNette,
        taxes: quote.taxes,
        accessoires: quote.accessoires,
        prime_totale: quote.primeTotale,
        garanties: FORMULES.find((f) => f.value === formule)?.garanties.slice() || [],
        bonus_pourcentage: bonus,
        reduction_pourcentage: reduction,
        source_tarif: "asaci_simulateur",
        statut: "accepte",
        date_validite: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
        asaci_contract_id: proposal.id,
        asaci_paiement_url: proposal.paymentUrl,
        asaci_statut: "PAID",
        agence_nom: user.agence_nom || "Abidjan Plateau",
      });

      const pol = convertirDevisEnPolice(dev.id, "comptant");
      setEmitted({
        policeNum: pol?.numero || proposal.reference,
        attestationNum: res.data.attestationNumber,
        paymentId: res.data.paymentId,
      });
      setStep(5);
      toast.success("Contrat payé, police émise et attestation digitale ASACI générée !");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Souscription ASACI Centurion v1.0"
        description="Parcours complet en 5 phases : OCR Pièce d'identité, OCR Carte grise, Tarification & Garanties, Paiement et Attestation digitale."
      />

      {/* Stepper */}
      <div className="grid gap-2 sm:grid-cols-5">
        {STEPS.map((s) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => s.num <= step && setStep(s.num)}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                active
                  ? "border-[#c9a227] bg-[#fdf8e7] text-slate-900"
                  : done
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              <s.icon className={`h-4 w-4 shrink-0 ${active ? "text-[#a58112]" : done ? "text-emerald-600" : "text-slate-400"}`} />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider">Étape {s.num}</p>
                <p className="truncate text-xs font-bold">{s.title}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Step 1: Partenariat & Parties */}
      {step === 1 && (
        <Card className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">1. Partenariat compagnie & Parties au contrat</h2>
              <p className="text-xs text-slate-500">Sélectionnez le partenariat (companyBrokerId), la durée et identifiez le souscripteur, l&apos;assuré et l&apos;apporteur.</p>
            </div>
            <Button variant="outline" onClick={scanCni} disabled={busy}>
              <FileScan className="h-4 w-4 text-[#a58112]" />
              OCR Pièce d&apos;identité (CNI)
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-slate-600">Compagnie partenaire (companyBrokerId)</label>
              <select value={compagnieNom} onChange={(e) => setCompagnieNom(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                {compagnies.filter((c) => c.asaci_partenariat_statut === "actif").map((c) => (
                  <option key={c.id} value={c.nom}>{c.nom} ({c.asaci_company_broker_id})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Durée de couverture (durationCode)</label>
              <select value={dureeMois} onChange={(e) => setDureeMois(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                {DUREES_ASACI.map((d) => <option key={d.code} value={d.mois}>{d.label} ({d.code})</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Nom complet du souscripteur</label>
              <input value={souscripteurNom} onChange={(e) => setSouscripteurNom(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Téléphone souscripteur</label>
              <input value={souscripteurTel} onChange={(e) => setSouscripteurTel(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">N° Pièce d&apos;identité / RCCM</label>
              <input value={souscripteurPiece} onChange={(e) => setSouscripteurPiece(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-mono" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Apporteur d&apos;affaires (referreId)</label>
              <select value={apporteurId} onChange={(e) => setApporteurId(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                <option value="">Production directe cabinet</option>
                {apporteurs.map((a) => <option key={a.id} value={a.id}>{a.nom_complet} ({a.asaci_referrer_id})</option>)}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input type="checkbox" checked={assureDifferent} onChange={(e) => setAssureDifferent(e.target.checked)} />
            L&apos;assuré principal est différent du souscripteur (insuredId distinct)
          </label>
          {assureDifferent && (
            <input placeholder="Nom complet de l'assuré principal" value={assureNom} onChange={(e) => setAssureNom(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" />
          )}

          <div className="flex justify-end">
            <Button variant="gold" onClick={() => setStep(2)}>Continuer vers Véhicule →</Button>
          </div>
        </Card>
      )}

      {/* Step 2: Véhicule & OCR */}
      {step === 2 && (
        <Card className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">2. Identification & OCR Carte Grise</h2>
              <p className="text-xs text-slate-500">Extrayez les caractéristiques depuis la carte grise (`/provider/vehicles/registration-card`) et complétez les référentiels.</p>
            </div>
            <Button variant="outline" onClick={scanCarteGrise} disabled={busy}>
              <Sparkles className="h-4 w-4 text-[#a58112]" />
              Scanner la carte grise (OCR)
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium text-slate-600">Immatriculation</label>
              <input value={immat} onChange={(e) => setImmat(e.target.value.toUpperCase())} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono font-bold" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Marque</label>
              <input value={marque} onChange={(e) => setMarque(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Modèle</label>
              <input value={modele} onChange={(e) => setModele(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-600">N° de châssis (VIN)</label>
              <input value={chassis} onChange={(e) => setChassis(e.target.value.toUpperCase())} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Énergie</label>
              <select value={energie} onChange={(e) => setEnergie(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                {ENERGIES.map((en) => <option key={en.value} value={en.value}>{en.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Puissance fiscale (CV)</label>
              <input type="number" value={puissance} onChange={(e) => setPuissance(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Année 1ère MEC</label>
              <input type="number" value={annee} onChange={(e) => setAnnee(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Valeur neuve (FCFA)</label>
              <input type="number" step={500000} value={valeurNeuve} onChange={(e) => setValeurNeuve(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
          </div>

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}>← Retour</Button>
            <Button variant="gold" onClick={() => setStep(3)}>Continuer vers Garanties →</Button>
          </div>
        </Card>
      )}

      {/* Step 3: Garanties & Prime */}
      {step === 3 && (
        <Card className="p-6 space-y-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-base font-bold text-slate-900">3. Garanties, Bonus, Réductions & Simulation</h2>
            <p className="text-xs text-slate-500">Sélectionnez la formule, appliquez le bonus et vérifiez la décomposition détaillée de la prime.</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {FORMULES.map((f) => (
              <button
                type="button"
                key={f.value}
                onClick={() => setFormule(f.value)}
                className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  formule === f.value ? "border-[#c9a227] bg-[#fdf8e7]/70" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <p className="text-sm font-bold text-slate-900">{f.label}</p>
                <ul className="mt-2 space-y-1 text-[11px] text-slate-600">
                  {f.garanties.slice(0, 4).map((g) => (
                    <li key={g}>• {g}</li>
                  ))}
                </ul>
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-xs font-medium text-slate-600">Bonus (%)</label>
              <input type="number" min={0} max={35} value={bonus} onChange={(e) => setBonus(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Réduction commerciale (%)</label>
              <input type="number" min={0} max={20} value={reduction} onChange={(e) => setReduction(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div className="flex items-end">
              <Button variant="primary" className="w-full" onClick={calculerGaranties} disabled={busy}>
                <Calculator className="h-4 w-4" />
                {busy ? "Simulation..." : "Simuler la prime"}
              </Button>
            </div>
          </div>

          {quote && (
            <div className="rounded-2xl border border-[#e7d188] bg-[#fdf8e7]/60 p-5 space-y-4">
              {quote.ageOverrideRequired && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                    <span>Véhicule de plus de 10 ans en Tous Risques : levée de dépassement d&apos;âge requise.</span>
                  </div>
                  <label className="flex items-center gap-1.5 font-semibold">
                    <input type="checkbox" checked={ageOverride} onChange={(e) => setAgeOverride(e.target.checked)} />
                    Autoriser la levée
                  </label>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#9a7813]">Prime Totale TTC Centurion</p>
                  <p className="text-xs text-slate-600">{compagnieNom} · {immat} · {dureeMois} mois</p>
                </div>
                <p className="num text-2xl font-bold text-slate-900">{formatFCFA(quote.primeTotale)}</p>
              </div>

              <div className="grid gap-2 sm:grid-cols-4 text-xs">
                <div className="rounded-lg bg-white p-2.5">Prime nette : <strong className="num block text-slate-900">{formatFCFA(quote.primeNette)}</strong></div>
                <div className="rounded-lg bg-white p-2.5">Accessoires : <strong className="num block text-slate-900">{formatFCFA(quote.accessoires)}</strong></div>
                <div className="rounded-lg bg-white p-2.5">FGA : <strong className="num block text-slate-900">{formatFCFA(quote.fga)}</strong></div>
                <div className="rounded-lg bg-white p-2.5">Taxes CIMA : <strong className="num block text-slate-900">{formatFCFA(quote.taxes)}</strong></div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {quote.decomposition.map((d) => (
                  <Badge key={d.code} variant="neutral">{d.label} : {formatFCFA(d.montant)}</Badge>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(2)}>← Retour</Button>
            <Button variant="gold" onClick={creerProposition} disabled={!quote || busy}>
              Créer la proposition ASACI →
            </Button>
          </div>
        </Card>
      )}

      {/* Step 4: Proposition & Paiement */}
      {step === 4 && proposal && quote && (
        <Card className="p-6 space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <Badge variant="gold">Proposition {proposal.reference} · DRAFT</Badge>
              <h2 className="mt-2 text-lg font-bold text-slate-900">Paiement de la proposition ASACI</h2>
              <p className="text-xs text-slate-500">ID contrat Centurion : <span className="font-mono">{proposal.id}</span></p>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Montant à encaisser</p>
              <p className="num text-2xl font-bold text-slate-900">{formatFCFA(quote.primeTotale)}</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1">
            <p className="font-semibold text-slate-700">Lien de paiement généré :</p>
            <p className="font-mono text-slate-600 break-all">{proposal.paymentUrl}</p>
          </div>

          <div className="flex flex-wrap justify-between gap-2">
            <Button variant="outline" onClick={() => setStep(3)}>← Modifier garanties</Button>
            <Button variant="gold" onClick={payerEtEmettre} disabled={busy}>
              <Landmark className="h-4 w-4" />
              {busy ? "Encaissement & émission..." : "Valider le paiement & Émettre l'attestation"}
            </Button>
          </div>
        </Card>
      )}

      {/* Step 5: Émission & Documents */}
      {step === 5 && emitted && (
        <Card className="p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Souscription ASACI finalisée avec succès !</h2>
          <p className="mx-auto max-w-lg text-sm text-slate-600">
            Le contrat a été synchronisé dans votre portefeuille Mentor Courtage avec sa police, sa quittance et son attestation digitale officielle.
          </p>
          <div className="mx-auto grid max-w-xl gap-3 sm:grid-cols-3 text-left">
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="text-[11px] text-slate-500">N° Police</p>
              <p className="font-mono text-xs font-bold text-slate-900">{emitted.policeNum}</p>
            </div>
            <div className="rounded-xl border border-[#e7d188] bg-[#fdf8e7]/60 p-3">
              <p className="text-[11px] text-[#9a7813]">Attestation ASACI</p>
              <p className="font-mono text-xs font-bold text-slate-900">{emitted.attestationNum}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="text-[11px] text-slate-500">Réf. Paiement</p>
              <p className="font-mono text-xs font-bold text-slate-900">{emitted.paymentId}</p>
            </div>
          </div>
          <div className="pt-2">
            <Button
              variant="gold"
              onClick={() => {
                setStep(1);
                setQuote(null);
                setProposal(null);
                setEmitted(null);
              }}
            >
              Nouvelle souscription
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
