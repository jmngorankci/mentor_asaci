import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ready: false, reason: "NOT_CONFIGURED" });
  }

  // Test rapide sur la table parametres / agences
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

  return NextResponse.json({
    ready: true,
    data: {
      parametres: parametresRes.data || null,
      agences: agencesRes.data || [],
      compagnies: compagniesRes.data || [],
      apporteurs: apporteursRes.data || [],
      clients: clientsRes.data || [],
      vehicules: vehiculesRes.data || [],
      devis: devisRes.data || [],
      polices: policesRes.data || [],
      avenants: avenantsRes.data || [],
      attestations: attestationsRes.data || [],
      echeances: echeancesRes.data || [],
      paiements: paiementsRes.data || [],
      commissions: commissionsRes.data || [],
      auditLogs: logsRes.data || [],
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
