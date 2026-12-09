import type { AvenantType, UserProfil } from "./types";

export const PROFILS: Record<UserProfil, string> = {
  directeur: "Directeur",
  responsable: "Responsable d'agence",
  courtier: "Courtier",
  caissier: "Caissier",
  client: "Client",
};

export const TYPES_CLIENT = [
  { value: "particulier", label: "Particulier" },
  { value: "entreprise", label: "Entreprise / Flotte" },
  { value: "taxi_transporteur", label: "Taxi & Transporteur" },
] as const;

export const CATEGORIES_VEHICULE = [
  { value: "tourisme", label: "Cat. 1 — Tourisme (VP)" },
  { value: "utilitaire", label: "Cat. 2 — Utilitaire / Transport propre" },
  { value: "poids_lourd", label: "Cat. 3 — Transport public marchandises" },
  { value: "taxi", label: "Cat. 4 — Taxi / VTC / Transport voyageurs" },
  { value: "moto", label: "Cat. 5 — 2 & 3 roues" },
] as const;

export const USAGES = [
  { value: "prive", label: "Promenade & Affaires (Privé)" },
  { value: "professionnel", label: "Usage professionnel" },
  { value: "transport_public", label: "Transport public de personnes" },
  { value: "transport_marchandises", label: "Transport de marchandises" },
] as const;

export const ENERGIES = [
  { value: "ESSENCE", label: "Essence" },
  { value: "DIESEL", label: "Diesel / Gasoil" },
  { value: "HYBRIDE", label: "Hybride" },
  { value: "ELECTRIQUE", label: "Électrique" },
] as const;

export const DUREES_ASACI = [
  { code: "1M", mois: 1, label: "1 mois" },
  { code: "3M", mois: 3, label: "3 mois (Trimestriel)" },
  { code: "6M", mois: 6, label: "6 mois (Semestriel)" },
  { code: "12M", mois: 12, label: "12 mois (Annuel)" },
] as const;

export const FORMULES = [
  {
    value: "tiers_simple",
    label: "Tiers Simple (RC + DR)",
    garanties: ["Responsabilité Civile", "Défense & Recours"],
    coeff: 1.0,
  },
  {
    value: "tiers_etendu",
    label: "Tiers Étendu (RC + Vol + Incendie + BDG)",
    garanties: [
      "Responsabilité Civile",
      "Défense & Recours",
      "Incendie",
      "Vol & Braquage",
      "Bris de glaces",
      "IPT (Individuelle Personnes Transportées)",
    ],
    coeff: 1.75,
  },
  {
    value: "tous_risques",
    label: "Tous Risques Premium",
    garanties: [
      "Responsabilité Civile",
      "Défense & Recours",
      "Dommages Tous Accidents",
      "Incendie",
      "Vol & Braquage",
      "Bris de glaces",
      "IPT Renforcée",
      "Assistance 0 km & Dépannage",
    ],
    coeff: 2.85,
  },
] as const;

export const MODES_PAIEMENT = [
  { value: "wave", label: "Wave" },
  { value: "orange", label: "Orange Money" },
  { value: "mtn", label: "MTN MoMo" },
  { value: "guichet", label: "Guichet (Espèces / Chèque)" },
  { value: "virement", label: "Virement bancaire" },
  { value: "asaci_lien", label: "Lien de paiement ASACI" },
] as const;

export const TYPES_AVENANT_ASACI: {
  value: AvenantType;
  codeApi: string;
  label: string;
  description: string;
  avecPrime: boolean;
  avecRistourne?: boolean;
}[] = [
  {
    value: "renouvellement",
    codeApi: "RENEWAL",
    label: "Renouvellement",
    description: "Reconduire un contrat pour une nouvelle période avec prime recalculée.",
    avecPrime: true,
  },
  {
    value: "prorogation",
    codeApi: "EXTENSION",
    label: "Prorogation",
    description: "Prolonger la date d'échéance d'un contrat actif avec complément de prime.",
    avecPrime: true,
  },
  {
    value: "modification",
    codeApi: "MODIFICATION",
    label: "Modification polyvalente",
    description: "Modifier le souscripteur, les garanties ou les véhicules en une cotation.",
    avecPrime: true,
  },
  {
    value: "incorporation_vehicules",
    codeApi: "VEHICLE_INCORPORATION",
    label: "Incorporation de véhicules",
    description: "Ajouter un ou plusieurs véhicules à une flotte au prorata restant.",
    avecPrime: true,
  },
  {
    value: "retrait_vehicules",
    codeApi: "VEHICLE_WITHDRAWAL",
    label: "Retrait de véhicules",
    description: "Retirer un ou plusieurs véhicules d'une flotte avec ristourne au prorata.",
    avecPrime: false,
    avecRistourne: true,
  },
  {
    value: "changement_immatriculation",
    codeApi: "REGISTRATION_CHANGE",
    label: "Changement d'immatriculation",
    description: "Remplacer l'immatriculation définitive d'un véhicule et rééditer son attestation.",
    avecPrime: false,
  },
  {
    value: "changement_assure",
    codeApi: "INSURED_CHANGE",
    label: "Changement d'assuré",
    description: "Transférer la garantie d'un véhicule à un nouvel assuré (vente, donation).",
    avecPrime: false,
  },
  {
    value: "changement_apporteur",
    codeApi: "REFERRER_CHANGE",
    label: "Changement d'apporteur",
    description: "Remplacer l'apporteur d'affaires rattaché au contrat sans frais.",
    avecPrime: false,
  },
  {
    value: "suspension",
    codeApi: "SUSPENSION",
    label: "Suspension",
    description: "Suspendre temporairement la couverture d'un contrat actif sans frais.",
    avecPrime: false,
  },
  {
    value: "remise_en_vigueur_normale",
    codeApi: "REINSTATEMENT_NORMAL",
    label: "Remise en vigueur normale",
    description: "Reprendre la couverture après suspension sans modifier l'échéance.",
    avecPrime: false,
  },
  {
    value: "remise_en_vigueur_prorogation",
    codeApi: "REINSTATEMENT_EXTENSION",
    label: "Remise en vigueur avec prorogation",
    description: "Reprendre la couverture en reportant l'échéance de la durée suspendue.",
    avecPrime: false,
  },
  {
    value: "remise_en_vigueur_ristourne",
    codeApi: "REINSTATEMENT_REFUND",
    label: "Remise en vigueur avec ristourne",
    description: "Reprendre la couverture avec remboursement de la période suspendue.",
    avecPrime: false,
    avecRistourne: true,
  },
  {
    value: "resiliation",
    codeApi: "TERMINATION",
    label: "Résiliation",
    description: "Mettre fin au contrat avant son terme avec ristourne de la période non courue.",
    avecPrime: false,
    avecRistourne: true,
  },
  {
    value: "demande_annulation",
    codeApi: "CANCELLATION_REQUEST",
    label: "Demande d'annulation",
    description: "Demander à la compagnie l'annulation d'un contrat émis.",
    avecPrime: false,
  },
];

export function libelleFormule(val: string): string {
  return FORMULES.find((f) => f.value === val)?.label || val;
}

export function libelleAvenant(val: AvenantType): string {
  return TYPES_AVENANT_ASACI.find((a) => a.value === val)?.label || val;
}
