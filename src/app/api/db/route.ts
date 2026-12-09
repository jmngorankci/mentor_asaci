import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ready: false, reason: "NOT_CONFIGURED" });
  }

  const probe = await supabase.from("agences").select("id").limit(1);
  if (probe.error) {
    return NextResponse.json({
      ready: false,
      reason: "MIGRATIONS_REQUIRED",
      error: probe.error.message,
    });
  }

  const [
    parametresRes,
    agencesRes,
    compagniesRes,
    apporteursRes,
    clientsRes,
    vehiculesRes,
    devisRes,
    policesRes,
    avenantsRes,
    attestationsRes,
    echeancesRes,
    paiementsRes,
    commissionsRes,
    logsRes,
  ] = await Promise.all([
    supabase.from("parametres").select("*").limit(1).maybeSingle(),
    supabase.from("agences").select("*").order("nom"),
    supabase.from("compagnies").select("*").order("nom"),
    supabase.from("apporteurs").select("*").order("nom_complet"),
    supabase.from("clients").select("*").order("created_at", { ascending: false }),
    supabase.from("vehicules").select("*").order("created_at", { ascending: false }),
    supabase.from("devis").select("*").order("created_at", { ascending: false }),
    supabase.from("polices").select("*").order("created_at", { ascending: false }),
    supabase.from("avenants").select("*").order("created_at", { ascending: false }),
    supabase.from("attestations").select("*").order("created_at", { ascending: false }),
    supabase.from("echeances").select("*").order("date_echeance", { ascending: true }),
    supabase.from("paiements").select("*").order("date_paiement", { ascending: false }),
    supabase.from("commissions_asaci").select("*").order("date_operation", { ascending: false }),
    supabase.from("asaci_audit_logs").select("*").order("created_at", { ascending: false }).limit(60),
  ]);

  const agences = agencesRes.data || [];
  const compagnies = compagniesRes.data || [];
  const apporteurs = apporteursRes.data || [];
  const clientsRaw = clientsRes.data || [];
  const vehiculesRaw = vehiculesRes.data || [];
  const devisRaw = devisRes.data || [];
  const policesRaw = policesRes.data || [];
  const avenantsRaw = avenantsRes.data || [];
  const attestationsRaw = attestationsRes.data || [];
  const echeancesRaw = echeancesRes.data || [];
  const paiementsRaw = paiementsRes.data || [];
  const commissionsRaw = commissionsRes.data || [];
  const auditLogs = logsRes.data || [];

  const agenceMap = new Map(agences.map((a) => [a.id, a.nom]));
  const clientMap = new Map(clientsRaw.map((c) => [c.id, c]));
  const vehMap = new Map(vehiculesRaw.map((v) => [v.id, v]));
  const appMap = new Map(apporteurs.map((a) => [a.id, a]));
  const policeMap = new Map(policesRaw.map((p) => [p.id, p]));

  const clients = clientsRaw.map((c) => ({
    ...c,
    agence_nom: c.agence_id ? agenceMap.get(c.agence_id) || "" : "",
  }));

  const vehicules = vehiculesRaw.map((v) => ({
    ...v,
    client_nom: clientMap.get(v.client_id)?.nom_complet || "",
    valeur_neuve: Number(v.valeur_neuve || 0),
    valeur_venale: Number(v.valeur_venale || 0),
    bonus_malus: Number(v.bonus_malus || 0),
  }));

  const devis = devisRaw.map((d) => {
    const cl = clientMap.get(d.client_id);
    const veh = vehMap.get(d.vehicule_id);
    const app = appMap.get(d.apporteur_id);
    return {
      ...d,
      client_nom: cl?.nom_complet || "Client",
      client_email: cl?.email || "",
      client_telephone: cl?.telephone || "",
      apporteur_nom: app?.nom_complet || "",
      immatriculation: veh?.immatriculation || "—",
      compagnie: d.compagnie_nom || "",
      prime_nette: Number(d.prime_nette || 0),
      taxes: Number(d.taxes || 0),
      accessoires: Number(d.accessoires || 0),
      prime_totale: Number(d.prime_totale || 0),
      garanties: Array.isArray(d.garanties) ? d.garanties : [],
      agence_nom: d.agence_id ? agenceMap.get(d.agence_id) || "" : "",
    };
  });

  const polices = policesRaw.map((p) => {
    const cl = clientMap.get(p.client_id);
    const veh = vehMap.get(p.vehicule_id);
    return {
      ...p,
      client_nom: cl?.nom_complet || "Client",
      client_email: cl?.email || "",
      client_telephone: cl?.telephone || "",
      immatriculation: veh?.immatriculation || "—",
      compagnie: p.compagnie_nom || "",
      prime_totale: Number(p.prime_totale || 0),
      commission_taux: Number(p.commission_taux || 15),
      agence_nom: p.agence_id ? agenceMap.get(p.agence_id) || "" : "",
    };
  });

  const avenants = avenantsRaw.map((a) => {
    const pol = policeMap.get(a.police_id);
    const cl = pol ? clientMap.get(pol.client_id) : null;
    const veh = pol ? vehMap.get(pol.vehicule_id) : null;
    return {
      ...a,
      police_numero: pol?.numero || "—",
      client_nom: cl?.nom_complet || "Client",
      immatriculation: veh?.immatriculation || "—",
      compagnie: pol?.compagnie_nom || "",
      prime_nette: Number(a.prime_nette || 0),
      taxes: Number(a.taxes || 0),
      prime_totale: Number(a.prime_totale || 0),
    };
  });

  const attestations = attestationsRaw.map((a) => {
    const pol = policeMap.get(a.police_id);
    const cl = pol ? clientMap.get(pol.client_id) : null;
    return {
      ...a,
      police_numero: pol?.numero || "—",
      client_nom: cl?.nom_complet || "Client",
      agence_nom: a.agence_id ? agenceMap.get(a.agence_id) || "" : "",
    };
  });

  const echeances = echeancesRaw.map((e) => {
    const pol = policeMap.get(e.police_id);
    const cl = pol ? clientMap.get(pol.client_id) : null;
    const veh = pol ? vehMap.get(pol.vehicule_id) : null;
    return {
      ...e,
      numero_police: pol?.numero || "—",
      client_nom: cl?.nom_complet || "Client",
      client_email: cl?.email || "",
      client_telephone: cl?.telephone || "",
      immatriculation: veh?.immatriculation || "—",
      montant: Number(e.montant || 0),
      agence_nom: e.agence_id ? agenceMap.get(e.agence_id) || "" : "",
    };
  });

  const paiements = paiementsRaw.map((p) => {
    const pol = policeMap.get(p.police_id);
    const cl = pol ? clientMap.get(pol.client_id) : null;
    return {
      ...p,
      numero_police: pol?.numero || "—",
      client_nom: cl?.nom_complet || "Client",
      montant: Number(p.montant || 0),
      agence_nom: p.agence_id ? agenceMap.get(p.agence_id) || "" : "",
    };
  });

  const commissions = commissionsRaw.map((c) => {
    const pol = policeMap.get(c.police_id);
    return {
      ...c,
      police_numero: pol?.numero || "",
      montant: Number(c.montant || 0),
    };
  });

  return NextResponse.json({
    ready: true,
    data: {
      parametres: parametresRes.data || null,
      agences,
      compagnies: compagnies.map((c) => ({ ...c, taux_commission: Number(c.taux_commission || 15) })),
      apporteurs: apporteurs.map((a) => ({ ...a, taux_retrocession: Number(a.taux_retrocession || 5) })),
      clients,
      vehicules,
      devis,
      polices,
      avenants,
      attestations,
      echeances,
      paiements,
      commissions,
      auditLogs,
    },
  });
}

const ALLOWED_TABLES = new Set([
  "agences",
  "compagnies",
  "apporteurs",
  "clients",
  "vehicules",
  "devis",
  "polices",
  "avenants",
  "attestations",
  "echeances",
  "paiements",
  "commissions_asaci",
  "asaci_audit_logs",
  "parametres",
]);

export async function POST(req: NextRequest) {
  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré" }, { status: 400 });
  }

  try {
    const body = await req.json();
    const { table, op, data, id } = body as {
      table: string;
      op: "insert" | "update" | "delete";
      data?: Record<string, unknown>;
      id?: string;
    };

    if (!ALLOWED_TABLES.has(table)) {
      return NextResponse.json({ ok: false, error: "Table non autorisée" }, { status: 403 });
    }

    if (op === "insert" && data) {
      const res = await supabase.from(table).insert(data).select().single();
      if (res.error) return NextResponse.json({ ok: false, error: res.error.message }, { status: 400 });
      return NextResponse.json({ ok: true, data: res.data });
    }

    if (op === "update" && data && id) {
      const res = await supabase.from(table).update(data).eq("id", id).select().single();
      if (res.error) return NextResponse.json({ ok: false, error: res.error.message }, { status: 400 });
      return NextResponse.json({ ok: true, data: res.data });
    }

    if (op === "delete" && id) {
      const res = await supabase.from(table).delete().eq("id", id);
      if (res.error) return NextResponse.json({ ok: false, error: res.error.message }, { status: 400 });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: "Opération invalide" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur DB" },
      { status: 500 }
    );
  }
}
