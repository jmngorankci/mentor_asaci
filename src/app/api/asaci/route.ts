import { NextRequest, NextResponse } from "next/server";
import { callAsaci, getAsaciConfig } from "@/lib/asaci/client";

export async function GET() {
  const cfg = getAsaciConfig();
  return NextResponse.json({
    ok: true,
    mode: cfg.mode,
    baseUrl: cfg.baseUrl,
    workspace: cfg.workspace,
    hasKeyId: Boolean(cfg.keyId),
    hasSecret: Boolean(cfg.secret),
    brokerCode: cfg.brokerCode,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, payload } = body as { action: string; payload?: Record<string, unknown> };

    let method = "GET";
    let path = "/provider/durations";

    switch (action) {
      case "ping":
      case "partenariats":
        method = "GET";
        path = "/provider/lnk-broker-companies?page=0&size=50";
        break;
      case "durees":
        method = "GET";
        path = "/provider/durations";
        break;
      case "ocr_cni":
        method = "POST";
        path = "/provider/pieces/identity-card/subscriber";
        break;
      case "ocr_carte_grise":
        method = "POST";
        path = "/provider/vehicles/registration-card";
        break;
      case "simuler_prime":
        method = "POST";
        path = "/provider/pricing/calculate";
        break;
      case "creer_proposition":
        method = "POST";
        path = "/provider/contracts";
        break;
      case "payer_proposition":
        method = "POST";
        path = `/provider/contracts/${payload?.contractId || "draft"}/pay`;
        break;
      case "coter_avenant":
        method = "PATCH";
        path = `/provider/contracts/${payload?.contractId || "ctr"}/endorsements`;
        break;
      case "payer_avenant":
        method = "POST";
        path = `/provider/endorsements/${payload?.endorsementId || "end"}/pay`;
        break;
      case "commissions_wallet":
        method = "GET";
        path = "/provider/commissions/wallet";
        break;
      case "retirer_commissions":
        method = "POST";
        path = "/provider/commissions/withdrawals";
        break;
      case "demander_rattachement":
        method = "POST";
        path = `/provider/companies/${payload?.companyId || "cmp"}/request`;
        break;
      case "accepter_invitation":
        method = "POST";
        path = `/provider/companies/${payload?.companyId || "cmp"}/accept`;
        break;
      default:
        return NextResponse.json(
          { ok: false, problem: { title: "Action inconnue", detail: `Action ASACI non supportée : ${action}` } },
          { status: 400 }
        );
    }

    const result = await callAsaci(method, path, {
      json: method !== "GET" ? payload : undefined,
    });

    return NextResponse.json({
      ...result,
      meta: { method, path, action },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        problem: {
          title: "Erreur serveur ASACI",
          detail: err instanceof Error ? err.message : "Erreur inattendue",
        },
      },
      { status: 500 }
    );
  }
}
