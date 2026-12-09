export type UserProfil = "directeur" | "responsable" | "courtier" | "caissier" | "client";

export interface UserSession {
  id: string;
  email: string;
  full_name: string;
  profil: UserProfil;
  agence_id?: string | null;
  agence_nom?: string | null;
  telephone?: string | null;
}

export interface Agence {
  id: string;
  nom: string;
  code: string;
  ville: string;
  telephone?: string;
  email?: string;
  responsable?: string;
  actif: boolean;
}

export interface Compagnie {
  id: string;
  nom: string;
  code: string;
  taux_commission: number;
  contact?: string;
  email?: string;
  asaci_company_id?: string;
  asaci_company_broker_id?: string;
  asaci_partenariat_statut?: "actif" | "en_attente" | "invite" | "inactif";
  asaci_api_key_configured?: boolean;
  actif: boolean;
}

export interface Apporteur {
  id: string;
  nom_complet: string;
  code: string;
  telephone?: string;
  email?: string;
  taux_retrocession: number;
  asaci_referrer_id?: string;
  actif: boolean;
}

export interface Client {
  id: string;
  nom_complet: string;
  type_client: "particulier" | "entreprise" | "taxi_transporteur";
  telephone: string;
  email?: string;
  piece_type?: string;
  piece_numero?: string;
  adresse?: string;
  ville?: string;
  agence_id?: string;
  agence_nom?: string;
  asaci_subscriber_id?: string;
  asaci_insured_id?: string;
  courtier_email?: string;
  notes?: string;
  created_at: string;
}

export interface Vehicule {
  id: string;
  client_id: string;
  client_nom?: string;
  immatriculation: string;
  marque: string;
  modele: string;
  categorie: string;
  usage: string;
  genre?: string;
  energie?: string;
  ville_circulation?: string;
  puissance_fiscale: number;
  places: number;
  valeur_neuve: number;
  valeur_venale?: number;
  annee: number;
  bonus_malus: number;
  chassis?: string;
  asaci_vehicle_id?: string;
  actif: boolean;
}

export interface Devis {
  id: string;
  numero: string;
  client_id: string;
  client_nom: string;
  client_email?: string;
  client_telephone?: string;
  assure_id?: string;
  assure_nom?: string;
  apporteur_id?: string;
  apporteur_nom?: string;
  vehicule_id?: string;
  immatriculation: string;
  compagnie: string;
  formule: string;
  duree_mois: number;
  duration_code?: string;
  prime_nette: number;
  taxes: number;
  accessoires: number;
  prime_totale: number;
  garanties: string[];
  bonus_pourcentage?: number;
  reduction_pourcentage?: number;
  source_tarif: "simulateur_local" | "asaci_simulateur" | "asaci_centurion";
  statut: "brouillon" | "envoye" | "accepte" | "refuse" | "converti" | "expire";
  date_validite: string;
  asaci_contract_id?: string;
  asaci_paiement_url?: string;
  asaci_statut?: string;
  agence_nom?: string;
  notes?: string;
  created_at: string;
}

export interface Police {
  id: string;
  numero: string;
  devis_id?: string;
  client_id: string;
  client_nom: string;
  client_email?: string;
  client_telephone?: string;
  vehicule_id?: string;
  immatriculation: string;
  compagnie: string;
  formule: string;
  date_effet: string;
  date_echeance: string;
  prime_totale: number;
  fractionnement: "comptant" | "semestriel" | "trimestriel";
  commission_taux: number;
  statut: "actif" | "en_attente" | "suspendu" | "expire" | "resilie" | "annule";
  asaci_contract_id?: string;
  asaci_policy_number?: string;
  agence_nom?: string;
  notes?: string;
}

export type AvenantType =
  | "renouvellement"
  | "prorogation"
  | "modification"
  | "incorporation_vehicules"
  | "retrait_vehicules"
  | "changement_immatriculation"
  | "changement_assure"
  | "changement_apporteur"
  | "suspension"
  | "remise_en_vigueur_normale"
  | "remise_en_vigueur_prorogation"
  | "remise_en_vigueur_ristourne"
  | "resiliation"
  | "demande_annulation";

export interface Avenant {
  id: string;
  numero: string;
  police_id: string;
  police_numero: string;
  client_nom: string;
  immatriculation: string;
  compagnie: string;
  type_avenant: AvenantType;
  motif_code: string;
  motif_libelle: string;
  date_effet: string;
  date_echeance?: string;
  prime_nette: number;
  taxes: number;
  prime_totale: number;
  statut: "brouillon" | "cote" | "en_attente_paiement" | "paye" | "emis" | "rejete" | "annule";
  asaci_endorsement_id?: string;
  asaci_payment_url?: string;
  observation?: string;
  created_at: string;
}

export interface Attestation {
  id: string;
  numero: string;
  police_id: string;
  police_numero: string;
  client_nom: string;
  immatriculation: string;
  source: "asaci" | "asaci_simulateur" | "cabinet";
  date_debut: string;
  date_fin: string;
  url_verification?: string;
  statut: "emise" | "envoyee" | "annulee";
  envoye_le?: string;
  canal?: string;
  telephone?: string;
  agence_nom?: string;
}

export interface Echeance {
  id: string;
  police_id: string;
  numero_police: string;
  client_nom: string;
  client_email?: string;
  client_telephone?: string;
  immatriculation: string;
  numero_quittance: string;
  date_echeance: string;
  montant: number;
  statut: "a_payer" | "partiel" | "paye" | "en_retard" | "annule";
  date_paiement?: string;
  mode_paiement?: string;
  relances: number;
  relance_le?: string;
  agence_nom?: string;
}

export interface Paiement {
  id: string;
  police_id?: string;
  numero_police: string;
  client_nom: string;
  montant: number;
  mode: "guichet" | "wave" | "orange" | "mtn" | "virement" | "asaci_lien";
  reference: string;
  statut: "valide" | "en_attente" | "echoue";
  telephone?: string;
  caissier_email?: string;
  date_paiement: string;
  agence_nom?: string;
}

export interface CommissionAsaci {
  id: string;
  police_numero?: string;
  compagnie_nom: string;
  montant: number;
  statut: "disponible" | "retire" | "en_cours";
  type_operation: "commission" | "retrait";
  moyen_reversement?: string;
  reference: string;
  date_operation: string;
}

export interface AsaciAuditLog {
  id: string;
  mode: "simulator" | "preprod" | "prod";
  methode: string;
  chemin: string;
  statut_http: number;
  succes: boolean;
  latence_ms: number;
  erreur_title?: string;
  erreur_detail?: string;
  created_at: string;
}

export interface ParametresCabinet {
  raison_sociale: string;
  adresse: string;
  telephone: string;
  email: string;
  numero_agrement: string;
  taux_taxe: number;
  commission_defaut: number;
  asaci_actif: boolean;
  asaci_mode: "simulator" | "preprod" | "prod";
  asaci_base_url: string;
  asaci_workspace: string;
  asaci_identifiant: string;
  asaci_broker_code: string;
  mobile_money_actif: boolean;
  operateurs: string[];
  mentions_quittance: string;
}
