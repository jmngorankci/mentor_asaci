"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  DEMO_USERS,
  INITIAL_AGENCES,
  INITIAL_APPORTEURS,
  INITIAL_ATTESTATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_AVENANTS,
  INITIAL_CLIENTS,
  INITIAL_COMMISSIONS,
  INITIAL_COMPAGNIES,
  INITIAL_DEVIS,
  INITIAL_ECHEANCES,
  INITIAL_PAIEMENTS,
  INITIAL_PARAMETRES,
  INITIAL_POLICES,
  INITIAL_VEHICULES,
} from "./demo-data";
import { toast } from "sonner";
import { createClient, isSupabaseConfigured } from "./supabase/client";
import type {
  Agence,
  Apporteur,
  AsaciAuditLog,
  Attestation,
  Avenant,
  Client,
  CommissionAsaci,
  Compagnie,
  Devis,
  Echeance,
  Paiement,
  ParametresCabinet,
  Police,
  UserProfil,
  UserSession,
  Vehicule,
} from "./types";

export type DbStatus = "supabase_live" | "migrations_required" | "demo";

interface StoreState {
  user: UserSession;
  isAuthenticated: boolean;
  supabaseReady: boolean;
  dbStatus: DbStatus;
  parametres: ParametresCabinet;
  agences: Agence[];
  compagnies: Compagnie[];
  apporteurs: Apporteur[];
  clients: Client[];
  vehicules: Vehicule[];
  devis: Devis[];
  polices: Police[];
  avenants: Avenant[];
  attestations: Attestation[];
  echeances: Echeance[];
  paiements: Paiement[];
  commissions: CommissionAsaci[];
  auditLogs: AsaciAuditLog[];
  // Actions
  switchDemoProfil: (profil: UserProfil) => void;
  signOut: () => Promise<void>;
  refreshFromSupabase: () => Promise<void>;
  addClient: (c: Omit<Client, "id" | "created_at">) => Client;
  addVehicule: (v: Omit<Vehicule, "id">) => Vehicule;
  addApporteur: (a: Omit<Apporteur, "id">) => Apporteur;
  addDevis: (d: Omit<Devis, "id" | "numero" | "created_at">) => Devis;
  convertirDevisEnPolice: (devisId: string, fractionnement: Police["fractionnement"]) => Police | null;
  addAvenant: (a: Omit<Avenant, "id" | "numero" | "created_at">) => Avenant;
  updateAvenantStatut: (id: string, statut: Avenant["statut"]) => void;
  addAttestation: (a: Omit<Attestation, "id">) => Attestation;
  marquerAttestationEnvoyee: (id: string, canal: string, telephone?: string) => void;
  encaisserEcheance: (echeanceId: string, mode: Paiement["mode"], telephone?: string) => Paiement | null;
  relancerEcheance: (echeanceId: string) => void;
  addCommissionOp: (op: Omit<CommissionAsaci, "id">) => void;
  updateCompagnie: (id: string, patch: Partial<Compagnie>) => void;
  addCompagnie: (c: Omit<Compagnie, "id">) => void;
  addAgence: (a: Omit<Agence, "id">) => void;
  updateParametres: (patch: Partial<ParametresCabinet>) => void;
  addAuditLog: (log: Omit<AsaciAuditLog, "id" | "created_at">) => void;
  resetDemo: () => void;
}

const STORAGE_KEY = "mentor_courtage_v3_state";

const StoreContext = createContext<StoreState | null>(null);

// File d'attente séquentielle pour garantir l'ordre des clés étrangères dans PostgreSQL
// (ex. clients -> vehicules -> devis -> polices -> echeances -> attestations)
let dbWriteQueue: Promise<unknown> = Promise.resolve();

function persistToDb(
  table: string,
  op: "insert" | "update" | "delete",
  data?: Record<string, unknown>,
  id?: string
): Promise<boolean> {
  const task = dbWriteQueue.then(async () => {
    try {
      const res = await fetch("/api/db", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table, op, data, id }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(`Erreur Supabase (${table}) : ${json.error || "écriture refusée"}`);
        return false;
      }
      return true;
    } catch {
      toast.error(`Erreur réseau lors de la sauvegarde Supabase (${table}).`);
      return false;
    }
  });
  dbWriteQueue = task.catch(() => {});
  return task;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession>(DEMO_USERS[0]);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [dbStatus, setDbStatus] = useState<DbStatus>("demo");
  const [parametres, setParametres] = useState<ParametresCabinet>(INITIAL_PARAMETRES);
  const [agences, setAgences] = useState<Agence[]>(INITIAL_AGENCES);
  const [compagnies, setCompagnies] = useState<Compagnie[]>(INITIAL_COMPAGNIES);
  const [apporteurs, setApporteurs] = useState<Apporteur[]>(INITIAL_APPORTEURS);
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [vehicules, setVehicules] = useState<Vehicule[]>(INITIAL_VEHICULES);
  const [devis, setDevis] = useState<Devis[]>(INITIAL_DEVIS);
  const [polices, setPolices] = useState<Police[]>(INITIAL_POLICES);
  const [avenants, setAvenants] = useState<Avenant[]>(INITIAL_AVENANTS);
  const [attestations, setAttestations] = useState<Attestation[]>(INITIAL_ATTESTATIONS);
  const [echeances, setEcheances] = useState<Echeance[]>(INITIAL_ECHEANCES);
  const [paiements, setPaiements] = useState<Paiement[]>(INITIAL_PAIEMENTS);
  const [commissions, setCommissions] = useState<CommissionAsaci[]>(INITIAL_COMMISSIONS);
  const [auditLogs, setAuditLogs] = useState<AsaciAuditLog[]>(INITIAL_AUDIT_LOGS);
  const [hydrated, setHydrated] = useState(false);

  const supabaseReady = isSupabaseConfigured();

  const refreshFromSupabase = async () => {
    if (!supabaseReady) {
      setDbStatus("demo");
      return;
    }
    try {
      const res = await fetch("/api/db");
      const json = await res.json();
      if (!json.ready) {
        setDbStatus(json.reason === "MIGRATIONS_REQUIRED" ? "migrations_required" : "demo");
        return;
      }
      setDbStatus("supabase_live");
      const d = json.data;
      if (d.parametres) setParametres((prev) => ({ ...prev, ...d.parametres }));
      // Remplacement STRICT par les données réelles de Supabase (aucune donnée fictive conservée)
      setAgences(d.agences || []);
      setCompagnies(d.compagnies || []);
      setApporteurs(d.apporteurs || []);
      setClients(d.clients || []);
      setVehicules(d.vehicules || []);
      setDevis(d.devis || []);
      setPolices(d.polices || []);
      setAvenants(d.avenants || []);
      setAttestations(d.attestations || []);
      setEcheances(d.echeances || []);
      setPaiements(d.paiements || []);
      setCommissions(d.commissions || []);
      setAuditLogs(d.auditLogs || []);
    } catch {
      setDbStatus("demo");
    }
  };

  // Auth Supabase listener
  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setIsAuthenticated(true);
        setUser({
          id: data.user.id,
          email: data.user.email || "",
          full_name: (data.user.user_metadata?.full_name as string) || data.user.email?.split("@")[0] || "Utilisateur",
          profil: ((data.user.user_metadata?.profil as UserProfil) || "directeur"),
          agence_nom: "Abidjan Plateau",
        });
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setIsAuthenticated(true);
        setUser({
          id: session.user.id,
          email: session.user.email || "",
          full_name: (session.user.user_metadata?.full_name as string) || session.user.email?.split("@")[0] || "Utilisateur",
          profil: ((session.user.user_metadata?.profil as UserProfil) || "directeur"),
          agence_nom: "Abidjan Plateau",
        });
      } else {
        setIsAuthenticated(false);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  // Hydratation initiale : Supabase Live en priorité (zéro cache fictif si Supabase configuré)
  useEffect(() => {
    if (supabaseReady) {
      setHydrated(true);
      refreshFromSupabase();
      return;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const p = JSON.parse(saved);
        if (p.user) setUser(p.user);
        if (p.parametres) setParametres(p.parametres);
        if (p.agences) setAgences(p.agences);
        if (p.compagnies) setCompagnies(p.compagnies);
        if (p.apporteurs) setApporteurs(p.apporteurs);
        if (p.clients) setClients(p.clients);
        if (p.vehicules) setVehicules(p.vehicules);
        if (p.devis) setDevis(p.devis);
        if (p.polices) setPolices(p.polices);
        if (p.avenants) setAvenants(p.avenants);
        if (p.attestations) setAttestations(p.attestations);
        if (p.echeances) setEcheances(p.echeances);
        if (p.paiements) setPaiements(p.paiements);
        if (p.commissions) setCommissions(p.commissions);
        if (p.auditLogs) setAuditLogs(p.auditLogs);
      }
    } catch {
      // Ignore
    }
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hydrated || dbStatus === "supabase_live") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user,
          parametres,
          agences,
          compagnies,
          apporteurs,
          clients,
          vehicules,
          devis,
          polices,
          avenants,
          attestations,
          echeances,
          paiements,
          commissions,
          auditLogs: auditLogs.slice(0, 60),
        })
      );
    } catch {
      // Ignore
    }
  }, [
    hydrated,
    user,
    parametres,
    agences,
    compagnies,
    apporteurs,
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
  ]);

  const switchDemoProfil = (profil: UserProfil) => {
    const found = DEMO_USERS.find((u) => u.profil === profil);
    if (found) setUser(found);
  };

  const signOut = async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    setIsAuthenticated(false);
    setUser(DEMO_USERS[0]);
  };

  const addClient = (c: Omit<Client, "id" | "created_at">) => {
    const item: Client = {
      ...c,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString().slice(0, 10),
    };
    setClients((prev) => [item, ...prev]);
    if (dbStatus === "supabase_live") {
      persistToDb("clients", "insert", {
        id: item.id,
        nom_complet: item.nom_complet,
        type_client: item.type_client,
        telephone: item.telephone,
        email: item.email,
        piece_type: item.piece_type,
        piece_numero: item.piece_numero,
        adresse: item.adresse,
        ville: item.ville,
        asaci_subscriber_id: item.asaci_subscriber_id,
      });
    }
    return item;
  };

  const addVehicule = (v: Omit<Vehicule, "id">) => {
    const item: Vehicule = { ...v, id: crypto.randomUUID() };
    setVehicules((prev) => [item, ...prev]);
    if (dbStatus === "supabase_live") {
      persistToDb("vehicules", "insert", {
        id: item.id,
        client_id: item.client_id,
        immatriculation: item.immatriculation,
        marque: item.marque,
        modele: item.modele,
        categorie: item.categorie,
        usage: item.usage,
        energie: item.energie,
        ville_circulation: item.ville_circulation,
        puissance_fiscale: item.puissance_fiscale,
        places: item.places,
        valeur_neuve: item.valeur_neuve,
        annee: item.annee,
        bonus_malus: item.bonus_malus,
        chassis: item.chassis,
        asaci_vehicle_id: item.asaci_vehicle_id,
        actif: item.actif,
      });
    }
    return item;
  };

  const addApporteur = (a: Omit<Apporteur, "id">) => {
    const item: Apporteur = { ...a, id: crypto.randomUUID() };
    setApporteurs((prev) => [item, ...prev]);
    if (dbStatus === "supabase_live") {
      persistToDb("apporteurs", "insert", {
        id: item.id,
        nom_complet: item.nom_complet,
        code: item.code,
        telephone: item.telephone,
        email: item.email,
        taux_retrocession: item.taux_retrocession,
        asaci_referrer_id: item.asaci_referrer_id,
        actif: item.actif,
      });
    }
    return item;
  };

  const addDevis = (d: Omit<Devis, "id" | "numero" | "created_at">) => {
    const suffix = `${String(devis.length + 1).padStart(3, "0")}-${String(Date.now()).slice(-4)}`;
    const item: Devis = {
      ...d,
      id: crypto.randomUUID(),
      numero: `DEV-2026-${suffix}`,
      created_at: new Date().toISOString().slice(0, 10),
    };
    setDevis((prev) => [item, ...prev]);
    if (dbStatus === "supabase_live") {
      persistToDb("devis", "insert", {
        id: item.id,
        numero: item.numero,
        client_id: item.client_id,
        vehicule_id: item.vehicule_id,
        compagnie_nom: item.compagnie,
        formule: item.formule,
        duree_mois: item.duree_mois,
        duration_code: item.duration_code,
        prime_nette: item.prime_nette,
        taxes: item.taxes,
        accessoires: item.accessoires,
        prime_totale: item.prime_totale,
        garanties: item.garanties,
        bonus_pourcentage: item.bonus_pourcentage,
        source_tarif: item.source_tarif,
        statut: item.statut,
        date_validite: item.date_validite,
        asaci_contract_id: item.asaci_contract_id,
        asaci_paiement_url: item.asaci_paiement_url,
        asaci_statut: item.asaci_statut,
      });
    }
    return item;
  };

  const convertirDevisEnPolice = (devisId: string, fractionnement: Police["fractionnement"]) => {
    const d = devis.find((x) => x.id === devisId);
    if (!d) return null;
    const today = new Date();
    const echeance = new Date(today);
    echeance.setMonth(echeance.getMonth() + (d.duree_mois || 12));

    const suffix = `${String(polices.length + 1).padStart(3, "0")}-${String(Date.now()).slice(-4)}`;
    const num = `POL-2026-${suffix}`;
    const comp = compagnies.find((c) => c.nom === d.compagnie);
    const police: Police = {
      id: crypto.randomUUID(),
      numero: num,
      devis_id: d.id,
      client_id: d.client_id,
      client_nom: d.client_nom,
      client_email: d.client_email,
      client_telephone: d.client_telephone,
      vehicule_id: d.vehicule_id,
      immatriculation: d.immatriculation,
      compagnie: d.compagnie,
      formule: d.formule,
      date_effet: today.toISOString().slice(0, 10),
      date_echeance: echeance.toISOString().slice(0, 10),
      prime_totale: d.prime_totale,
      fractionnement,
      commission_taux: comp?.taux_commission ?? parametres.commission_defaut,
      statut: "actif",
      asaci_contract_id: d.asaci_contract_id,
      asaci_policy_number: d.asaci_contract_id ? `ASACI-${num}` : undefined,
      agence_nom: d.agence_nom || user.agence_nom || "Abidjan Plateau",
    };

    setPolices((prev) => [police, ...prev]);
    setDevis((prev) => prev.map((x) => (x.id === devisId ? { ...x, statut: "converti" } : x)));

    const nb = fractionnement === "trimestriel" ? 4 : fractionnement === "semestriel" ? 2 : 1;
    const stepMonths = fractionnement === "trimestriel" ? 3 : fractionnement === "semestriel" ? 6 : 12;
    const part = Math.round(police.prime_totale / nb);
    const newEcheances: Echeance[] = Array.from({ length: nb }).map((_, idx) => {
      const dt = new Date(today);
      dt.setMonth(dt.getMonth() + idx * stepMonths);
      return {
        id: crypto.randomUUID(),
        police_id: police.id,
        numero_police: police.numero,
        client_nom: police.client_nom,
        client_email: police.client_email,
        client_telephone: police.client_telephone,
        immatriculation: police.immatriculation,
        numero_quittance: `QUI-${police.numero.replace("POL-", "")}-${idx + 1}`,
        date_echeance: dt.toISOString().slice(0, 10),
        montant: idx === nb - 1 ? police.prime_totale - part * (nb - 1) : part,
        statut: "a_payer",
        relances: 0,
        agence_nom: police.agence_nom,
      };
    });
    setEcheances((prev) => [...newEcheances, ...prev]);

    const att: Attestation = {
      id: crypto.randomUUID(),
      numero: `ATT-ASACI-2026-${Math.floor(10000 + Math.random() * 89999)}`,
      police_id: police.id,
      police_numero: police.numero,
      client_nom: police.client_nom,
      immatriculation: police.immatriculation,
      source: d.asaci_contract_id ? "asaci_simulateur" : "cabinet",
      date_debut: police.date_effet,
      date_fin: police.date_echeance,
      url_verification: `https://verif.asaci.tech/ATT-${num}`,
      statut: "emise",
      agence_nom: police.agence_nom,
    };
    setAttestations((prev) => [att, ...prev]);

    if (dbStatus === "supabase_live") {
      (async () => {
        const policeOk = await persistToDb("polices", "insert", {
          id: police.id,
          numero: police.numero,
          devis_id: police.devis_id,
          client_id: police.client_id,
          vehicule_id: police.vehicule_id || null,
          compagnie_nom: police.compagnie,
          formule: police.formule,
          date_effet: police.date_effet,
          date_echeance: police.date_echeance,
          prime_totale: police.prime_totale,
          fractionnement: police.fractionnement,
          commission_taux: police.commission_taux,
          statut: police.statut,
          asaci_contract_id: police.asaci_contract_id || null,
          asaci_policy_number: police.asaci_policy_number || null,
        });
        if (!policeOk) return;

        await persistToDb("devis", "update", { statut: "converti" }, devisId);
        for (const ech of newEcheances) {
          await persistToDb("echeances", "insert", {
            id: ech.id,
            police_id: ech.police_id,
            numero_quittance: ech.numero_quittance,
            date_echeance: ech.date_echeance,
            montant: ech.montant,
            statut: ech.statut,
            relances: 0,
          });
        }
        await persistToDb("attestations", "insert", {
          id: att.id,
          numero: att.numero,
          police_id: att.police_id,
          immatriculation: att.immatriculation,
          source: att.source,
          date_debut: att.date_debut,
          date_fin: att.date_fin,
          url_verification: att.url_verification,
          statut: att.statut,
        });
      })();
    }

    return police;
  };

  const addAvenant = (a: Omit<Avenant, "id" | "numero" | "created_at">) => {
    const item: Avenant = {
      ...a,
      id: crypto.randomUUID(),
      numero: `AV-2026-${String(40 + avenants.length + 1).padStart(4, "0")}`,
      created_at: new Date().toISOString().slice(0, 10),
    };
    setAvenants((prev) => [item, ...prev]);
    if (dbStatus === "supabase_live") {
      persistToDb("avenants", "insert", {
        id: item.id,
        numero: item.numero,
        police_id: item.police_id,
        type_avenant: item.type_avenant,
        motif_code: item.motif_code,
        motif_libelle: item.motif_libelle,
        date_effet: item.date_effet,
        prime_nette: item.prime_nette,
        taxes: item.taxes,
        prime_totale: item.prime_totale,
        statut: item.statut,
        asaci_endorsement_id: item.asaci_endorsement_id,
        asaci_payment_url: item.asaci_payment_url,
        observation: item.observation,
      });
    }
    if (a.type_avenant === "suspension") {
      setPolices((prev) => prev.map((p) => (p.id === a.police_id ? { ...p, statut: "suspendu" } : p)));
    } else if (a.type_avenant === "resiliation") {
      setPolices((prev) => prev.map((p) => (p.id === a.police_id ? { ...p, statut: "resilie" } : p)));
    } else if (a.type_avenant.startsWith("remise_en_vigueur")) {
      setPolices((prev) => prev.map((p) => (p.id === a.police_id ? { ...p, statut: "actif" } : p)));
    }
    return item;
  };

  const updateAvenantStatut = (id: string, statut: Avenant["statut"]) => {
    setAvenants((prev) => prev.map((a) => (a.id === id ? { ...a, statut } : a)));
    if (dbStatus === "supabase_live") {
      persistToDb("avenants", "update", { statut }, id);
    }
  };

  const addAttestation = (a: Omit<Attestation, "id">) => {
    const item: Attestation = { ...a, id: crypto.randomUUID() };
    setAttestations((prev) => [item, ...prev]);
    return item;
  };

  const marquerAttestationEnvoyee = (id: string, canal: string, telephone?: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setAttestations((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, statut: "envoyee", canal, telephone: telephone || a.telephone, envoye_le: today } : a
      )
    );
    if (dbStatus === "supabase_live") {
      persistToDb("attestations", "update", { statut: "envoyee", canal, telephone, envoye_le: today }, id);
    }
  };

  const encaisserEcheance = (echeanceId: string, mode: Paiement["mode"], telephone?: string) => {
    const e = echeances.find((x) => x.id === echeanceId);
    if (!e) return null;
    const today = new Date().toISOString().slice(0, 10);
    const p: Paiement = {
      id: crypto.randomUUID(),
      police_id: e.police_id,
      numero_police: e.numero_police,
      client_nom: e.client_nom,
      montant: e.montant,
      mode,
      reference: `${mode.toUpperCase().slice(0, 3)}-${Date.now().toString().slice(-6)}`,
      statut: "valide",
      telephone: telephone || e.client_telephone,
      caissier_email: user.email,
      date_paiement: today,
      agence_nom: e.agence_nom || user.agence_nom || "Abidjan Plateau",
    };
    setPaiements((prev) => [p, ...prev]);
    setEcheances((prev) =>
      prev.map((x) => (x.id === echeanceId ? { ...x, statut: "paye", date_paiement: today, mode_paiement: mode } : x))
    );
    if (dbStatus === "supabase_live") {
      persistToDb("paiements", "insert", {
        id: p.id,
        police_id: p.police_id,
        echeance_id: echeanceId,
        montant: p.montant,
        mode: p.mode,
        reference: p.reference,
        statut: p.statut,
        telephone: p.telephone,
      });
      persistToDb("echeances", "update", { statut: "paye", date_paiement: today, mode_paiement: mode }, echeanceId);
    }
    return p;
  };

  const relancerEcheance = (echeanceId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    const target = echeances.find((x) => x.id === echeanceId);
    setEcheances((prev) =>
      prev.map((x) => (x.id === echeanceId ? { ...x, relances: x.relances + 1, relance_le: today } : x))
    );
    if (dbStatus === "supabase_live" && target) {
      persistToDb("echeances", "update", { relances: target.relances + 1, relance_le: today }, echeanceId);
    }
  };

  const addCommissionOp = (op: Omit<CommissionAsaci, "id">) => {
    const item = { ...op, id: crypto.randomUUID() };
    setCommissions((prev) => [item, ...prev]);
    if (dbStatus === "supabase_live") {
      persistToDb("commissions_asaci", "insert", {
        id: item.id,
        compagnie_nom: item.compagnie_nom,
        montant: item.montant,
        statut: item.statut,
        type_operation: item.type_operation,
        moyen_reversement: item.moyen_reversement,
        reference: item.reference,
      });
    }
  };

  const updateCompagnie = (id: string, patch: Partial<Compagnie>) => {
    setCompagnies((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    if (dbStatus === "supabase_live") {
      persistToDb("compagnies", "update", patch as Record<string, unknown>, id);
    }
  };

  const addCompagnie = (c: Omit<Compagnie, "id">) => {
    const item = { ...c, id: crypto.randomUUID() };
    setCompagnies((prev) => [...prev, item]);
    if (dbStatus === "supabase_live") persistToDb("compagnies", "insert", item as Record<string, unknown>);
  };

  const addAgence = (a: Omit<Agence, "id">) => {
    const item = { ...a, id: crypto.randomUUID() };
    setAgences((prev) => [...prev, item]);
    if (dbStatus === "supabase_live") persistToDb("agences", "insert", item as Record<string, unknown>);
  };

  const updateParametres = (patch: Partial<ParametresCabinet>) => {
    setParametres((prev) => ({ ...prev, ...patch }));
  };

  const addAuditLog = (log: Omit<AsaciAuditLog, "id" | "created_at">) => {
    const item: AsaciAuditLog = {
      ...log,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    setAuditLogs((prev) => [item, ...prev.slice(0, 59)]);
    if (dbStatus === "supabase_live") {
      persistToDb("asaci_audit_logs", "insert", {
        id: item.id,
        mode: item.mode,
        methode: item.methode,
        chemin: item.chemin,
        statut_http: item.statut_http,
        succes: item.succes,
        latence_ms: item.latence_ms,
        erreur_title: item.erreur_title,
        erreur_detail: item.erreur_detail,
      });
    }
  };

  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(DEMO_USERS[0]);
    setParametres(INITIAL_PARAMETRES);
    setAgences(INITIAL_AGENCES);
    setCompagnies(INITIAL_COMPAGNIES);
    setApporteurs(INITIAL_APPORTEURS);
    setClients(INITIAL_CLIENTS);
    setVehicules(INITIAL_VEHICULES);
    setDevis(INITIAL_DEVIS);
    setPolices(INITIAL_POLICES);
    setAvenants(INITIAL_AVENANTS);
    setAttestations(INITIAL_ATTESTATIONS);
    setEcheances(INITIAL_ECHEANCES);
    setPaiements(INITIAL_PAIEMENTS);
    setCommissions(INITIAL_COMMISSIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
  };

  return (
    <StoreContext.Provider
      value={{
        user,
        isAuthenticated,
        supabaseReady,
        dbStatus,
        parametres,
        agences,
        compagnies,
        apporteurs,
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
        switchDemoProfil,
        signOut,
        refreshFromSupabase,
        addClient,
        addVehicule,
        addApporteur,
        addDevis,
        convertirDevisEnPolice,
        addAvenant,
        updateAvenantStatut,
        addAttestation,
        marquerAttestationEnvoyee,
        encaisserEcheance,
        relancerEcheance,
        addCommissionOp,
        updateCompagnie,
        addCompagnie,
        addAgence,
        updateParametres,
        addAuditLog,
        resetDemo,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore doit être utilisé dans StoreProvider");
  return ctx;
}
