import crypto from "crypto";

/**
 * Client officiel de l'API Plateforme Souscription Centurion (ASACI Technologies).
 * - Signature HMAC-SHA256 : HMAC(secret, keyId + timestamp + nonce + METHOD + pathname + search + sha256(body))
 * - En-têtes : X-Workspace, X-Api-Key, X-Timestamp, X-Nonce, X-Signature, X-Broker-Code
 * - Bascule automatiquement en Simulateur réaliste lorsque ASACI_MODE=simulator ou que les clés ne sont pas renseignées.
 */

export interface AsaciConfig {
  mode: "simulator" | "preprod" | "prod";
  baseUrl: string;
  workspace: string;
  keyId: string;
  secret: string;
  brokerCode: string;
}

export interface AsaciResponse<T = unknown> {
  ok: boolean;
  status: number;
  mode: "simulator" | "preprod" | "prod";
  latencyMs: number;
  data: T | null;
  problem: {
    title: string;
    detail: string;
    status?: number;
    exception?: string;
  } | null;
}

export function getAsaciConfig(overrides?: Partial<AsaciConfig>): AsaciConfig {
  const baseUrl = (overrides?.baseUrl || process.env.ASACI_BASE_URL || "https://horizon-broker.pp.asaci.tech/api/v1").trim();
  const workspace = (overrides?.workspace || process.env.ASACI_WORKSPACE || "broker").trim();
  const keyId = (overrides?.keyId || process.env.ASACI_API_KEY_ID || "").trim();
  const secret = (overrides?.secret || process.env.ASACI_API_SECRET || "").trim();
  const brokerCode = (overrides?.brokerCode || process.env.ASACI_BROKER_CODE || "").trim();
  const envMode = (overrides?.mode || process.env.ASACI_MODE || "simulator") as AsaciConfig["mode"];

  const hasCredentials = Boolean(baseUrl && workspace && keyId && secret);
  const mode: AsaciConfig["mode"] = hasCredentials && envMode !== "simulator" ? envMode : "simulator";

  return { mode, baseUrl, workspace, keyId, secret, brokerCode };
}

function sha256Hex(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function hmacSha256Hex(secret: string, message: string): string {
  return crypto.createHmac("sha256", secret).update(message).digest("hex");
}

function randomNonce(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
}

/**
 * Simulateur réaliste conforme aux structures de l'API ASACI Centurion v1.0.
 * Permet de tester tout le parcours (OCR CNI, OCR Carte Grise, Tarification, Propositions,
 * Paiement, Attestations, Avenants, Commissions, Partenariats) sans clé réelle.
 */
function simulateCenturion<T>(method: string, path: string, body?: unknown): AsaciResponse<T> {
  const latencyMs = 75 + Math.floor(Math.random() * 140);
  const upper = method.toUpperCase();
  const payload = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  // 1. Partenariats & Durées
  if (path.startsWith("/provider/durations")) {
    return {
      ok: true,
      status: 200,
      mode: "simulator",
      latencyMs,
      problem: null,
      data: [
        { code: "1M", label: "1 mois", months: 1, active: true },
        { code: "3M", label: "3 mois", months: 3, active: true },
        { code: "6M", label: "6 mois", months: 6, active: true },
        { code: "12M", label: "12 mois", months: 12, active: true },
      ] as T,
    };
  }

  if (path.startsWith("/provider/lnk-broker-companies")) {
    return {
      ok: true,
      status: 200,
      mode: "simulator",
      latencyMs,
      problem: null,
      data: {
        content: [
          { id: "lnk_brk_nsia_001", companyId: "cmp_nsia_ci", companyName: "NSIA Assurances", code: "NSIA", commissionRate: 16, status: "ACTIVE" },
          { id: "lnk_brk_sunu_002", companyId: "cmp_sunu_ci", companyName: "SUNU Assurances IARD", code: "SUNU", commissionRate: 15, status: "ACTIVE" },
          { id: "lnk_brk_sanlam_003", companyId: "cmp_sanlam_ci", companyName: "SanlamAllianz CI", code: "SANLAM", commissionRate: 14.5, status: "ACTIVE" },
          { id: "lnk_brk_axa_004", companyId: "cmp_axa_ci", companyName: "AXA Côte d'Ivoire", code: "AXA", commissionRate: 15.5, status: "ACTIVE" },
        ],
      } as T,
    };
  }

  // 2. OCR Pièce d'identité
  if (path.includes("/pieces/identity-card")) {
    return {
      ok: true,
      status: 200,
      mode: "simulator",
      latencyMs,
      problem: null,
      data: {
        subscriberId: `sub_asaci_${Date.now().toString().slice(-6)}`,
        firstName: "Aya",
        lastName: "KOUASSI",
        fullName: "Kouassi Aya",
        documentType: "CNI",
        documentNumber: "CI004829104",
        birthDate: "1991-04-14",
        city: "Abidjan",
        confidence: 0.97,
      } as T,
    };
  }

  // 3. OCR Carte Grise
  if (path.includes("/registration-card")) {
    return {
      ok: true,
      status: 200,
      mode: "simulator",
      latencyMs,
      problem: null,
      data: {
        vehicleId: `veh_asaci_${Date.now().toString().slice(-6)}`,
        registrationNumber: (payload.immatriculation as string) || `DK-${Math.floor(1000 + Math.random() * 8999)}-CI`,
        brand: (payload.marque as string) || "Toyota",
        model: (payload.modele as string) || "Corolla Cross",
        chassisNumber: `JTM${crypto.randomBytes(6).toString("hex").toUpperCase()}`,
        fiscalPower: Number(payload.puissance_fiscale || 9),
        seats: Number(payload.places || 5),
        energy: (payload.energie as string) || "ESSENCE",
        firstRegistrationDate: "2023-03-15",
        confidence: 0.96,
      } as T,
    };
  }

  // 4. Simulation libre / Calcul de prime
  if (path.includes("/pricing/calculate") || path.includes("/guarantees/simulate") || path.includes("/calculate")) {
    const puissance = Number(payload.puissance_fiscale || 9);
    const dureeMois = Number(payload.duree_mois || 12);
    const formule = String(payload.formule || "tiers_etendu");
    const valeurNeuve = Number(payload.valeur_neuve || 15000000);
    const bonus = Math.min(35, Math.max(0, Number(payload.bonus_pourcentage || 0)));
    const reduction = Math.min(20, Math.max(0, Number(payload.reduction_pourcentage || 0)));

    const baseRc = 52000 + puissance * 4200;
    const coeffFormule = formule === "tous_risques" ? 2.7 : formule === "tiers_etendu" ? 1.65 : 1.0;
    const surchargeValeur = formule === "tiers_simple" ? 0 : Math.round(valeurNeuve * (formule === "tous_risques" ? 0.011 : 0.0045));
    const prorata = dureeMois / 12;
    const primeBrute = Math.round((baseRc * coeffFormule + surchargeValeur) * prorata);
    const remiseBonus = Math.round(primeBrute * (bonus / 100));
    const remiseComm = Math.round((primeBrute - remiseBonus) * (reduction / 100));
    const primeNette = Math.max(25000, primeBrute - remiseBonus - remiseComm);
    const accessoires = 10000;
    const fga = Math.round(primeNette * 0.02);
    const taxes = Math.round((primeNette + accessoires) * 0.145);
    const primeTotale = primeNette + accessoires + fga + taxes;

    return {
      ok: true,
      status: 200,
      mode: "simulator",
      latencyMs,
      problem: null,
      data: {
        primeNette,
        accessoires,
        fga,
        taxes,
        primeTotale,
        remiseBonus,
        remiseCommerciale: remiseComm,
        ageOverrideRequired: Number(payload.annee || 2022) < 2016 && formule === "tous_risques",
        decomposition: [
          { code: "RC", label: "Responsabilité Civile", montant: Math.round(baseRc * prorata) },
          { code: "DR", label: "Défense & Recours", montant: Math.round(12000 * prorata) },
          ...(formule !== "tiers_simple"
            ? [
                { code: "INC", label: "Incendie & Explosion", montant: Math.round(primeNette * 0.18) },
                { code: "VOL", label: "Vol & Braquage", montant: Math.round(primeNette * 0.22) },
                { code: "BDG", label: "Bris de Glaces", montant: Math.round(primeNette * 0.08) },
              ]
            : []),
          ...(formule === "tous_risques"
            ? [
                { code: "DTA", label: "Dommages Tous Accidents", montant: Math.round(primeNette * 0.32) },
                { code: "ASS", label: "Assistance 0 km", montant: 18000 },
              ]
            : []),
        ],
      } as T,
    };
  }

  // 5. Création proposition
  if (upper === "POST" && path === "/provider/contracts") {
    const id = `ctr_asaci_${Date.now().toString().slice(-6)}`;
    return {
      ok: true,
      status: 201,
      mode: "simulator",
      latencyMs,
      problem: null,
      data: {
        id,
        reference: `PROP-ASACI-${Date.now().toString().slice(-5)}`,
        status: "DRAFT",
        paymentUrl: `https://pay.pp.asaci.tech/checkout/${id}`,
        createdAt: new Date().toISOString(),
      } as T,
    };
  }

  // 6. Paiement proposition ou avenant
  if (upper === "POST" && (path.endsWith("/pay") || path.includes("/payments/resend"))) {
    const ref = `PAY-ASACI-${Date.now().toString().slice(-6)}`;
    return {
      ok: true,
      status: 200,
      mode: "simulator",
      latencyMs,
      problem: null,
      data: {
        paymentId: ref,
        status: "PAID",
        paymentUrl: `https://pay.pp.asaci.tech/checkout/${ref}`,
        attestationNumber: `ATT-ASACI-2026-${Math.floor(10000 + Math.random() * 89999)}`,
        paidAt: new Date().toISOString(),
      } as T,
    };
  }

  // 7. Cotation d'avenant (PATCH)
  if (upper === "PATCH" && path.includes("/endorsements")) {
    const type = String(payload.type_avenant || "modification");
    const primeBase = Number(payload.prime_base || 280000);
    let primeNette = 0;
    if (type === "renouvellement") primeNette = Math.round(primeBase * 0.95);
    else if (type === "prorogation") primeNette = Math.round(primeBase * 0.25);
    else if (type === "incorporation_vehicules") primeNette = Math.round(primeBase * 0.4);
    else if (type === "modification") primeNette = Math.round(primeBase * 0.15);
    else if (type === "retrait_vehicules" || type === "resiliation" || type === "remise_en_vigueur_ristourne") {
      primeNette = -Math.round(primeBase * 0.3);
    }
    const taxes = Math.round(primeNette * 0.145);
    const primeTotale = primeNette + taxes;
    const endId = `end_asaci_${Date.now().toString().slice(-6)}`;
    return {
      ok: true,
      status: 200,
      mode: "simulator",
      latencyMs,
      problem: null,
      data: {
        endorsementId: endId,
        type,
        status: primeTotale > 0 ? "QUOTED" : "ISSUED",
        primeNette,
        taxes,
        primeTotale,
        paymentUrl: primeTotale > 0 ? `https://pay.pp.asaci.tech/endorsement/${endId}` : null,
        attestationNumber: primeTotale <= 0 ? `ATT-AV-2026-${Math.floor(10000 + Math.random() * 89999)}` : null,
      } as T,
    };
  }

  // 8. Portefeuille Commissions
  if (path.startsWith("/provider/commissions/wallet")) {
    return {
      ok: true,
      status: 200,
      mode: "simulator",
      latencyMs,
      problem: null,
      data: {
        availableBalance: 1485000,
        pendingBalance: 342000,
        totalEarned: 6840000,
        totalWithdrawn: 5013000,
        currency: "XOF",
      } as T,
    };
  }

  // Fallback générique OK
  return {
    ok: true,
    status: 200,
    mode: "simulator",
    latencyMs,
    problem: null,
    data: { simulated: true, method: upper, path, timestamp: new Date().toISOString() } as T,
  };
}

export async function callAsaci<T = unknown>(
  method: string,
  path: string,
  options?: {
    json?: unknown;
    formData?: FormData;
    configOverrides?: Partial<AsaciConfig>;
  }
): Promise<AsaciResponse<T>> {
  const config = getAsaciConfig(options?.configOverrides);

  if (config.mode === "simulator") {
    return simulateCenturion<T>(method, path, options?.json);
  }

  const startedAt = Date.now();
  let url: URL;
  try {
    url = new URL(`${config.baseUrl.replace(/\/+$/, "")}${path}`);
  } catch {
    return {
      ok: false,
      status: 0,
      mode: config.mode,
      latencyMs: 0,
      data: null,
      problem: {
        title: "URL ASACI invalide",
        detail: "Vérifiez ASACI_BASE_URL dans .env.local ou dans les Paramètres.",
      },
    };
  }

  let bodyBytes = Buffer.alloc(0);
  let contentType: string | undefined;

  if (options?.formData) {
    const probe = new Response(options.formData);
    contentType = probe.headers.get("content-type") || undefined;
    bodyBytes = Buffer.from(await probe.arrayBuffer());
  } else if (options?.json !== undefined) {
    contentType = "application/json";
    bodyBytes = Buffer.from(JSON.stringify(options.json), "utf8");
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const nonce = randomNonce();
  const message =
    config.keyId +
    timestamp +
    nonce +
    method.toUpperCase() +
    url.pathname +
    url.search +
    sha256Hex(bodyBytes);
  const signature = hmacSha256Hex(config.secret, message);

  const headers: Record<string, string> = {
    "X-Workspace": config.workspace,
    "X-Api-Key": config.keyId,
    "X-Timestamp": timestamp,
    "X-Nonce": nonce,
    "X-Signature": signature,
  };
  if (contentType) headers["Content-Type"] = contentType;
  if (config.brokerCode) headers["X-Broker-Code"] = config.brokerCode;

  try {
    const res = await fetch(url.toString(), {
      method: method.toUpperCase(),
      headers,
      body: bodyBytes.length > 0 ? bodyBytes : undefined,
    });
    const latencyMs = Date.now() - startedAt;
    const raw = await res.text();
    let parsed: unknown = null;
    try {
      parsed = raw ? JSON.parse(raw) : null;
    } catch {
      parsed = { raw };
    }
    const errObj = (parsed && typeof parsed === "object" ? parsed : {}) as Record<string, string>;

    return {
      ok: res.ok,
      status: res.status,
      mode: config.mode,
      latencyMs,
      data: res.ok ? (parsed as T) : null,
      problem: res.ok
        ? null
        : {
            title: errObj.title || `Erreur ASACI ${res.status}`,
            detail: errObj.detail || errObj.message || "Requête refusée par la plateforme Centurion.",
            status: res.status,
            exception: errObj.exception,
          },
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      mode: config.mode,
      latencyMs: Date.now() - startedAt,
      data: null,
      problem: {
        title: "Plateforme ASACI injoignable",
        detail: err instanceof Error ? err.message : "Erreur réseau lors de l'appel Centurion.",
      },
    };
  }
}
