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
  UserSession,
  Vehicule,
} from "./types";

export const DEMO_USERS: UserSession[] = [
  {
    id: "usr-dir-1",
    email: "directeur@mentor-courtage.ci",
    full_name: "Jean-Marc N'Goran",
    profil: "directeur",
    agence_id: "ag-1",
    agence_nom: "Abidjan Plateau",
    telephone: "+225 07 07 10 20 30",
  },
  {
    id: "usr-resp-1",
    email: "cocody@mentor-courtage.ci",
    full_name: "Mariam Bamba",
    profil: "responsable",
    agence_id: "ag-2",
    agence_nom: "Abidjan Cocody",
    telephone: "+225 07 48 22 11 09",
  },
  {
    id: "usr-crt-1",
    email: "courtier@mentor-courtage.ci",
    full_name: "Koffi Franck Kouadio",
    profil: "courtier",
    agence_id: "ag-1",
    agence_nom: "Abidjan Plateau",
    telephone: "+225 05 55 88 99 00",
  },
  {
    id: "usr-cai-1",
    email: "caisse@mentor-courtage.ci",
    full_name: "Awa Touré",
    profil: "caissier",
    agence_id: "ag-1",
    agence_nom: "Abidjan Plateau",
    telephone: "+225 01 41 20 30 40",
  },
  {
    id: "usr-cli-1",
    email: "aya.kouassi@gmail.com",
    full_name: "Kouassi Aya",
    profil: "client",
    agence_id: "ag-1",
    agence_nom: "Abidjan Plateau",
    telephone: "+225 07 09 45 67 89",
  },
];

export const INITIAL_PARAMETRES: ParametresCabinet = {
  raison_sociale: "MENTOR COURTAGE ASSURANCES",
  adresse: "Immeuble Les Harmonies, Abidjan Plateau, Côte d'Ivoire",
  telephone: "+225 27 20 31 45 00",
  email: "contact@mentor-courtage.ci",
  numero_agrement: "AGR-CIMA-CI-2024-084",
  taux_taxe: 14.5,
  commission_defaut: 15,
  asaci_actif: true,
  asaci_mode: "simulator",
  asaci_base_url: "https://horizon-broker.pp.asaci.tech/api/v1",
  asaci_workspace: "broker",
  asaci_identifiant: "",
  asaci_broker_code: "BRK-MENTOR-CI",
  mobile_money_actif: true,
  operateurs: ["wave", "orange", "mtn"],
  mentions_quittance: "Quittance officielle MENTOR COURTAGE — Cabinet agréé CIMA / ASACI.",
};

export const INITIAL_AGENCES: Agence[] = [
  { id: "ag-1", nom: "Abidjan Plateau", code: "ABJ-PLT", ville: "Abidjan", telephone: "+225 27 20 31 45 01", email: "plateau@mentor-courtage.ci", responsable: "Jean-Marc N'Goran", actif: true },
  { id: "ag-2", nom: "Abidjan Cocody", code: "ABJ-COC", ville: "Abidjan", telephone: "+225 27 22 44 12 08", email: "cocody@mentor-courtage.ci", responsable: "Mariam Bamba", actif: true },
  { id: "ag-3", nom: "Bouaké Centre", code: "BKE-CTR", ville: "Bouaké", telephone: "+225 27 31 63 22 10", email: "bouake@mentor-courtage.ci", responsable: "Seydou Koné", actif: true },
  { id: "ag-4", nom: "San-Pédro Port", code: "SPD-PRT", ville: "San-Pédro", telephone: "+225 27 34 71 09 44", email: "sanpedro@mentor-courtage.ci", responsable: "Patrice Guei", actif: true },
];

export const INITIAL_COMPAGNIES: Compagnie[] = [
  { id: "cmp-1", nom: "NSIA Assurances", code: "NSIA", taux_commission: 16, contact: "+225 27 20 25 98 00", email: "partenaires@nsia.ci", asaci_company_id: "cmp_nsia_ci", asaci_company_broker_id: "lnk_brk_nsia_001", asaci_partenariat_statut: "actif", asaci_api_key_configured: true, actif: true },
  { id: "cmp-2", nom: "SUNU Assurances IARD", code: "SUNU", taux_commission: 15, contact: "+225 27 20 25 18 18", email: "courtage@sunu-group.com", asaci_company_id: "cmp_sunu_ci", asaci_company_broker_id: "lnk_brk_sunu_002", asaci_partenariat_statut: "actif", asaci_api_key_configured: true, actif: true },
  { id: "cmp-3", nom: "SanlamAllianz CI", code: "SANLAM", taux_commission: 14.5, contact: "+225 27 20 30 40 00", email: "brokers@sanlamallianz.ci", asaci_company_id: "cmp_sanlam_ci", asaci_company_broker_id: "lnk_brk_sanlam_003", asaci_partenariat_statut: "actif", asaci_api_key_configured: true, actif: true },
  { id: "cmp-4", nom: "AXA Côte d'Ivoire", code: "AXA", taux_commission: 15.5, contact: "+225 27 20 21 30 30", email: "distribution@axa.ci", asaci_company_id: "cmp_axa_ci", asaci_company_broker_id: "lnk_brk_axa_004", asaci_partenariat_statut: "actif", asaci_api_key_configured: true, actif: true },
  { id: "cmp-5", nom: "Leadway Assurance CI", code: "LEADWAY", taux_commission: 16.5, contact: "+225 27 20 22 77 00", email: "courtage@leadway.ci", asaci_company_id: "cmp_leadway_ci", asaci_company_broker_id: "lnk_brk_leadway_005", asaci_partenariat_statut: "invite", asaci_api_key_configured: false, actif: true },
];

export const INITIAL_APPORTEURS: Apporteur[] = [
  { id: "app-1", nom_complet: "Cabinet Horizon Auto", code: "APP-001", telephone: "+225 07 08 11 22 33", email: "horizon.auto@gmail.com", taux_retrocession: 5, asaci_referrer_id: "ref_asaci_001", actif: true },
  { id: "app-2", nom_complet: "Koffi Ange-Éric", code: "APP-002", telephone: "+225 05 44 90 12 18", email: "koffi.apporteur@gmail.com", taux_retrocession: 4.5, asaci_referrer_id: "ref_asaci_002", actif: true },
  { id: "app-3", nom_complet: "Ivoire Flotte Conseil", code: "APP-003", telephone: "+225 01 40 77 88 99", email: "flotte@ivoireconseil.ci", taux_retrocession: 6, asaci_referrer_id: "ref_asaci_003", actif: true },
];

export const INITIAL_CLIENTS: Client[] = [
  { id: "cli-1", nom_complet: "Kouassi Aya", type_client: "particulier", telephone: "+225 07 09 45 67 89", email: "aya.kouassi@gmail.com", piece_type: "CNI", piece_numero: "CI004829104", adresse: "Cocody Riviera 3", ville: "Abidjan", agence_id: "ag-1", agence_nom: "Abidjan Plateau", asaci_subscriber_id: "sub_asaci_1001", created_at: "2026-09-12" },
  { id: "cli-2", nom_complet: "Transport Bandama SARL", type_client: "entreprise", telephone: "+225 27 21 35 88 90", email: "flotte@bandama-transport.ci", piece_type: "RCCM", piece_numero: "CI-ABJ-2021-B-1492", adresse: "Zone Industrielle Yopougon", ville: "Abidjan", agence_id: "ag-1", agence_nom: "Abidjan Plateau", asaci_subscriber_id: "sub_asaci_1002", created_at: "2026-08-20" },
  { id: "cli-3", nom_complet: "Traoré Ibrahim", type_client: "taxi_transporteur", telephone: "+225 05 64 12 34 56", email: "ibrahim.traore@yahoo.fr", piece_type: "CNI", piece_numero: "CI008812349", adresse: "Marcory Zone 4", ville: "Abidjan", agence_id: "ag-2", agence_nom: "Abidjan Cocody", asaci_subscriber_id: "sub_asaci_1003", created_at: "2026-10-03" },
  { id: "cli-4", nom_complet: "Diomandé Fatou", type_client: "particulier", telephone: "+225 07 77 21 43 65", email: "fatou.diomande@gmail.com", piece_type: "Passeport", piece_numero: "22CI99041", adresse: "Deux Plateaux Vallon", ville: "Abidjan", agence_id: "ag-2", agence_nom: "Abidjan Cocody", asaci_subscriber_id: "sub_asaci_1004", created_at: "2026-10-18" },
  { id: "cli-5", nom_complet: "SARL Ivoire Logistique", type_client: "entreprise", telephone: "+225 27 21 75 00 44", email: "direction@ivoirelogistique.ci", piece_type: "RCCM", piece_numero: "CI-ABJ-2019-B-8812", adresse: "Vridi Port Autonome", ville: "Abidjan", agence_id: "ag-1", agence_nom: "Abidjan Plateau", asaci_subscriber_id: "sub_asaci_1005", created_at: "2026-07-05" },
];

export const INITIAL_VEHICULES: Vehicule[] = [
  { id: "veh-1", client_id: "cli-1", client_nom: "Kouassi Aya", immatriculation: "AA-4821-CI", marque: "Toyota", modele: "RAV4", categorie: "tourisme", usage: "prive", genre: "VP", energie: "ESSENCE", ville_circulation: "ABIDJAN", puissance_fiscale: 11, places: 5, valeur_neuve: 24500000, valeur_venale: 18000000, annee: 2022, bonus_malus: 15, chassis: "JTMWFREV50D148210", asaci_vehicle_id: "veh_asaci_5001", actif: true },
  { id: "veh-2", client_id: "cli-2", client_nom: "Transport Bandama SARL", immatriculation: "CI-9920-TR", marque: "Renault", modele: "Master", categorie: "utilitaire", usage: "transport_marchandises", genre: "VU", energie: "DIESEL", ville_circulation: "ABIDJAN", puissance_fiscale: 9, places: 3, valeur_neuve: 28000000, valeur_venale: 21000000, annee: 2023, bonus_malus: 10, chassis: "VF1MA000168992011", asaci_vehicle_id: "veh_asaci_5002", actif: true },
  { id: "veh-3", client_id: "cli-3", client_nom: "Traoré Ibrahim", immatriculation: "BB-1187-CI", marque: "Suzuki", modele: "Dzire", categorie: "taxi", usage: "transport_public", genre: "VP", energie: "ESSENCE", ville_circulation: "ABIDJAN", puissance_fiscale: 7, places: 5, valeur_neuve: 9500000, valeur_venale: 7200000, annee: 2021, bonus_malus: 0, chassis: "MA3EJKD1S00118792", asaci_vehicle_id: "veh_asaci_5003", actif: true },
  { id: "veh-4", client_id: "cli-4", client_nom: "Diomandé Fatou", immatriculation: "CC-7745-CI", marque: "Hyundai", modele: "Tucson", categorie: "tourisme", usage: "prive", genre: "VP", energie: "HYBRIDE", ville_circulation: "ABIDJAN", puissance_fiscale: 10, places: 5, valeur_neuve: 26000000, valeur_venale: 22500000, annee: 2024, bonus_malus: 20, chassis: "KMHJ3813GRU774501", asaci_vehicle_id: "veh_asaci_5004", actif: true },
  { id: "veh-5", client_id: "cli-5", client_nom: "SARL Ivoire Logistique", immatriculation: "CI-4410-TR", marque: "Mercedes-Benz", modele: "Actros 1845", categorie: "poids_lourd", usage: "transport_marchandises", genre: "PL", energie: "DIESEL", ville_circulation: "SAN-PEDRO", puissance_fiscale: 22, places: 2, valeur_neuve: 68000000, valeur_venale: 54000000, annee: 2022, bonus_malus: 5, chassis: "WDB9634031L441088", asaci_vehicle_id: "veh_asaci_5005", actif: true },
];

export const INITIAL_DEVIS: Devis[] = [
  {
    id: "dev-1",
    numero: "DEV-2026-0412",
    client_id: "cli-1",
    client_nom: "Kouassi Aya",
    client_email: "aya.kouassi@gmail.com",
    client_telephone: "+225 07 09 45 67 89",
    apporteur_id: "app-1",
    apporteur_nom: "Cabinet Horizon Auto",
    vehicule_id: "veh-1",
    immatriculation: "AA-4821-CI",
    compagnie: "NSIA Assurances",
    formule: "tous_risques",
    duree_mois: 12,
    duration_code: "12M",
    prime_nette: 320000,
    taxes: 46400,
    accessoires: 10000,
    prime_totale: 376400,
    garanties: ["Responsabilité Civile", "Dommages Tous Accidents", "Vol & Braquage", "Incendie", "Bris de glaces", "Assistance 0 km"],
    bonus_pourcentage: 15,
    source_tarif: "asaci_simulateur",
    statut: "converti",
    date_validite: "2026-12-30",
    asaci_contract_id: "ctr_asaci_2026_0148",
    asaci_statut: "PAID",
    agence_nom: "Abidjan Plateau",
    created_at: "2026-11-22",
  },
  {
    id: "dev-2",
    numero: "DEV-2026-0419",
    client_id: "cli-4",
    client_nom: "Diomandé Fatou",
    client_email: "fatou.diomande@gmail.com",
    client_telephone: "+225 07 77 21 43 65",
    vehicule_id: "veh-4",
    immatriculation: "CC-7745-CI",
    compagnie: "SUNU Assurances IARD",
    formule: "tiers_etendu",
    duree_mois: 12,
    duration_code: "12M",
    prime_nette: 195000,
    taxes: 28275,
    accessoires: 8000,
    prime_totale: 231275,
    garanties: ["Responsabilité Civile", "Défense & Recours", "Incendie", "Vol & Braquage", "Bris de glaces"],
    bonus_pourcentage: 20,
    source_tarif: "asaci_simulateur",
    statut: "envoye",
    date_validite: "2026-12-25",
    asaci_contract_id: "ctr_asaci_2026_0211",
    asaci_paiement_url: "https://pay.pp.asaci.tech/checkout/ctr_asaci_2026_0211",
    asaci_statut: "DRAFT",
    agence_nom: "Abidjan Cocody",
    created_at: "2026-12-06",
  },
];

export const INITIAL_POLICES: Police[] = [
  { id: "pol-1", numero: "POL-2026-0148", devis_id: "dev-1", client_id: "cli-1", client_nom: "Kouassi Aya", client_email: "aya.kouassi@gmail.com", client_telephone: "+225 07 09 45 67 89", vehicule_id: "veh-1", immatriculation: "AA-4821-CI", compagnie: "NSIA Assurances", formule: "tous_risques", date_effet: "2026-11-25", date_echeance: "2027-11-24", prime_totale: 376400, fractionnement: "semestriel", commission_taux: 16, statut: "actif", asaci_contract_id: "ctr_asaci_2026_0148", asaci_policy_number: "NSIA-CI-2026-88412", agence_nom: "Abidjan Plateau" },
  { id: "pol-2", numero: "POL-2026-0112", client_id: "cli-2", client_nom: "Transport Bandama SARL", client_email: "flotte@bandama-transport.ci", client_telephone: "+225 27 21 35 88 90", vehicule_id: "veh-2", immatriculation: "CI-9920-TR", compagnie: "SUNU Assurances IARD", formule: "tiers_etendu", date_effet: "2026-06-12", date_echeance: "2026-12-18", prime_totale: 640000, fractionnement: "comptant", commission_taux: 15, statut: "actif", asaci_contract_id: "ctr_asaci_2026_0112", asaci_policy_number: "SUNU-CI-2026-44109", agence_nom: "Abidjan Plateau" },
  { id: "pol-3", numero: "POL-2026-0097", client_id: "cli-3", client_nom: "Traoré Ibrahim", client_email: "ibrahim.traore@yahoo.fr", client_telephone: "+225 05 64 12 34 56", vehicule_id: "veh-3", immatriculation: "BB-1187-CI", compagnie: "SanlamAllianz CI", formule: "tiers_simple", date_effet: "2026-09-05", date_echeance: "2027-03-04", prime_totale: 249000, fractionnement: "semestriel", commission_taux: 14.5, statut: "actif", asaci_contract_id: "ctr_asaci_2026_0097", asaci_policy_number: "SLM-CI-2026-71203", agence_nom: "Abidjan Cocody" },
  { id: "pol-4", numero: "POL-2026-0061", client_id: "cli-5", client_nom: "SARL Ivoire Logistique", client_email: "direction@ivoirelogistique.ci", client_telephone: "+225 27 21 75 00 44", vehicule_id: "veh-5", immatriculation: "CI-4410-TR", compagnie: "AXA Côte d'Ivoire", formule: "tous_risques", date_effet: "2026-05-28", date_echeance: "2027-05-27", prime_totale: 1024000, fractionnement: "semestriel", commission_taux: 15.5, statut: "actif", asaci_contract_id: "ctr_asaci_2026_0061", asaci_policy_number: "AXA-CI-2026-30918", agence_nom: "Abidjan Plateau" },
];

export const INITIAL_AVENANTS: Avenant[] = [
  {
    id: "av-1",
    numero: "AV-2026-0034",
    police_id: "pol-2",
    police_numero: "POL-2026-0112",
    client_nom: "Transport Bandama SARL",
    immatriculation: "CI-9920-TR",
    compagnie: "SUNU Assurances IARD",
    type_avenant: "incorporation_vehicules",
    motif_code: "FLOTTE_AJOUT",
    motif_libelle: "Ajout d'un utilitaire à la flotte",
    date_effet: "2026-12-01",
    date_echeance: "2026-12-18",
    prime_nette: 85000,
    taxes: 12325,
    prime_totale: 97325,
    statut: "emis",
    asaci_endorsement_id: "end_asaci_2026_0034",
    created_at: "2026-12-01",
  },
  {
    id: "av-2",
    numero: "AV-2026-0039",
    police_id: "pol-1",
    police_numero: "POL-2026-0148",
    client_nom: "Kouassi Aya",
    immatriculation: "AA-4821-CI",
    compagnie: "NSIA Assurances",
    type_avenant: "changement_immatriculation",
    motif_code: "IMMAT_DEF",
    motif_libelle: "Passage immatriculation provisoire vers définitive",
    date_effet: "2026-12-07",
    prime_nette: 0,
    taxes: 0,
    prime_totale: 0,
    statut: "cote",
    asaci_endorsement_id: "end_asaci_2026_0039",
    created_at: "2026-12-07",
  },
];

export const INITIAL_ATTESTATIONS: Attestation[] = [
  { id: "att-1", numero: "ATT-ASACI-2026-88412", police_id: "pol-1", police_numero: "POL-2026-0148", client_nom: "Kouassi Aya", immatriculation: "AA-4821-CI", source: "asaci", date_debut: "2026-11-25", date_fin: "2027-11-24", url_verification: "https://verif.asaci.tech/ATT-ASACI-2026-88412", statut: "envoyee", envoye_le: "2026-11-25", canal: "WhatsApp", telephone: "+225 07 09 45 67 89", agence_nom: "Abidjan Plateau" },
  { id: "att-2", numero: "ATT-ASACI-2026-44109", police_id: "pol-2", police_numero: "POL-2026-0112", client_nom: "Transport Bandama SARL", immatriculation: "CI-9920-TR", source: "asaci", date_debut: "2026-06-12", date_fin: "2026-12-18", url_verification: "https://verif.asaci.tech/ATT-ASACI-2026-44109", statut: "emise", agence_nom: "Abidjan Plateau" },
  { id: "att-3", numero: "ATT-ASACI-2026-71203", police_id: "pol-3", police_numero: "POL-2026-0097", client_nom: "Traoré Ibrahim", immatriculation: "BB-1187-CI", source: "asaci_simulateur", date_debut: "2026-09-05", date_fin: "2027-03-04", url_verification: "https://verif.asaci.tech/ATT-ASACI-2026-71203", statut: "envoyee", envoye_le: "2026-09-06", canal: "SMS", telephone: "+225 05 64 12 34 56", agence_nom: "Abidjan Cocody" },
];

export const INITIAL_ECHEANCES: Echeance[] = [
  { id: "ech-1", police_id: "pol-1", numero_police: "POL-2026-0148", client_nom: "Kouassi Aya", client_email: "aya.kouassi@gmail.com", client_telephone: "+225 07 09 45 67 89", immatriculation: "AA-4821-CI", numero_quittance: "QUI-2026-0148-1", date_echeance: "2026-11-25", montant: 188200, statut: "paye", date_paiement: "2026-11-25", mode_paiement: "wave", relances: 0, agence_nom: "Abidjan Plateau" },
  { id: "ech-2", police_id: "pol-1", numero_police: "POL-2026-0148", client_nom: "Kouassi Aya", client_email: "aya.kouassi@gmail.com", client_telephone: "+225 07 09 45 67 89", immatriculation: "AA-4821-CI", numero_quittance: "QUI-2026-0148-2", date_echeance: "2027-05-25", montant: 188200, statut: "a_payer", relances: 0, agence_nom: "Abidjan Plateau" },
  { id: "ech-3", police_id: "pol-2", numero_police: "POL-2026-0112", client_nom: "Transport Bandama SARL", client_telephone: "+225 27 21 35 88 90", immatriculation: "CI-9920-TR", numero_quittance: "QUI-2026-0112-1", date_echeance: "2026-12-18", montant: 640000, statut: "a_payer", relances: 1, relance_le: "2026-12-07", agence_nom: "Abidjan Plateau" },
  { id: "ech-4", police_id: "pol-3", numero_police: "POL-2026-0097", client_nom: "Traoré Ibrahim", client_telephone: "+225 05 64 12 34 56", immatriculation: "BB-1187-CI", numero_quittance: "QUI-2026-0097-2", date_echeance: "2026-12-04", montant: 124500, statut: "en_retard", relances: 2, relance_le: "2026-12-08", agence_nom: "Abidjan Cocody" },
  { id: "ech-5", police_id: "pol-4", numero_police: "POL-2026-0061", client_nom: "SARL Ivoire Logistique", client_telephone: "+225 27 21 75 00 44", immatriculation: "CI-4410-TR", numero_quittance: "QUI-2026-0061-2", date_echeance: "2026-11-28", montant: 512000, statut: "en_retard", relances: 1, relance_le: "2026-12-03", agence_nom: "Abidjan Plateau" },
];

export const INITIAL_PAIEMENTS: Paiement[] = [
  { id: "pay-1", police_id: "pol-1", numero_police: "POL-2026-0148", client_nom: "Kouassi Aya", montant: 188200, mode: "wave", reference: "WV-20261125-9821", statut: "valide", telephone: "+225 07 09 45 67 89", caissier_email: "caisse@mentor-courtage.ci", date_paiement: "2026-11-25", agence_nom: "Abidjan Plateau" },
  { id: "pay-2", police_id: "pol-4", numero_police: "POL-2026-0061", client_nom: "SARL Ivoire Logistique", montant: 512000, mode: "virement", reference: "VIR-SGBCI-44102", statut: "valide", caissier_email: "caisse@mentor-courtage.ci", date_paiement: "2026-05-28", agence_nom: "Abidjan Plateau" },
  { id: "pay-3", police_id: "pol-3", numero_police: "POL-2026-0097", client_nom: "Traoré Ibrahim", montant: 124500, mode: "orange", reference: "OM-20260905-1187", statut: "valide", telephone: "+225 05 64 12 34 56", caissier_email: "cocody@mentor-courtage.ci", date_paiement: "2026-09-05", agence_nom: "Abidjan Cocody" },
];

export const INITIAL_COMMISSIONS: CommissionAsaci[] = [
  { id: "com-1", police_numero: "POL-2026-0148", compagnie_nom: "NSIA Assurances", montant: 60224, statut: "disponible", type_operation: "commission", reference: "COM-NSIA-2026-148", date_operation: "2026-11-25" },
  { id: "com-2", police_numero: "POL-2026-0112", compagnie_nom: "SUNU Assurances IARD", montant: 96000, statut: "disponible", type_operation: "commission", reference: "COM-SUNU-2026-112", date_operation: "2026-12-01" },
  { id: "com-3", police_numero: "POL-2026-0061", compagnie_nom: "AXA Côte d'Ivoire", montant: 158720, statut: "retire", type_operation: "commission", reference: "COM-AXA-2026-061", date_operation: "2026-11-12" },
  { id: "com-4", compagnie_nom: "Portefeuille ASACI", montant: -150000, statut: "retire", type_operation: "retrait", moyen_reversement: "Virement SGBCI •••• 4892", reference: "WDR-ASACI-2026-019", date_operation: "2026-11-20" },
];

export const INITIAL_AUDIT_LOGS: AsaciAuditLog[] = [
  { id: "log-1", mode: "simulator", methode: "GET", chemin: "/provider/lnk-broker-companies?page=0&size=50", statut_http: 200, succes: true, latence_ms: 84, created_at: "2026-12-09T11:20:00Z" },
  { id: "log-2", mode: "simulator", methode: "POST", chemin: "/provider/vehicles/registration-card", statut_http: 200, succes: true, latence_ms: 215, created_at: "2026-12-09T11:22:14Z" },
  { id: "log-3", mode: "simulator", methode: "POST", chemin: "/provider/contracts", statut_http: 201, succes: true, latence_ms: 142, created_at: "2026-12-09T11:24:09Z" },
  { id: "log-4", mode: "simulator", methode: "PATCH", chemin: "/provider/contracts/ctr_asaci_2026_0148/endorsements", statut_http: 200, succes: true, latence_ms: 168, created_at: "2026-12-09T11:31:45Z" },
];

export const PRODUCTION_MENSUELLE = [
  { mois: "Juil.", primes: 11200000, commissions: 1680000 },
  { mois: "Août", primes: 12650000, commissions: 1897500 },
  { mois: "Sept.", primes: 14900000, commissions: 2235000 },
  { mois: "Oct.", primes: 13850000, commissions: 2077500 },
  { mois: "Nov.", primes: 17100000, commissions: 2565000 },
  { mois: "Déc.", primes: 18450000, commissions: 2767500 },
];
