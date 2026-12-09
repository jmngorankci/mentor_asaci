-- ==============================================================================
-- MENTOR COURTAGE V3.0 — Schéma PostgreSQL complet (Supabase)
-- Compatible avec l'API Plateforme Souscription Centurion v1.0 (ASACI)
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. Enums métier
-- ------------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE user_profil AS ENUM ('directeur', 'responsable', 'courtier', 'caissier', 'client');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE client_type AS ENUM ('particulier', 'entreprise', 'taxi_transporteur');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE devis_statut AS ENUM ('brouillon', 'envoye', 'accepte', 'refuse', 'converti', 'expire');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE police_statut AS ENUM ('actif', 'en_attente', 'suspendu', 'expire', 'resilie', 'annule');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE avenant_type AS ENUM (
    'affaire_nouvelle',
    'renouvellement',
    'prorogation',
    'modification',
    'incorporation_vehicules',
    'retrait_vehicules',
    'changement_immatriculation',
    'changement_assure',
    'changement_apporteur',
    'suspension',
    'remise_en_vigueur_normale',
    'remise_en_vigueur_prorogation',
    'remise_en_vigueur_ristourne',
    'resiliation',
    'demande_annulation',
    'annulation'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE avenant_statut AS ENUM ('brouillon', 'cote', 'en_attente_paiement', 'paye', 'emis', 'rejete', 'annule');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE echeance_statut AS ENUM ('a_payer', 'partiel', 'paye', 'en_retard', 'annule');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE paiement_mode AS ENUM ('guichet', 'wave', 'orange', 'mtn', 'virement', 'asaci_lien');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ------------------------------------------------------------------------------
-- 2. Agences & Compagnies partenaires
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.agences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  ville TEXT NOT NULL DEFAULT 'Abidjan',
  telephone TEXT,
  email TEXT,
  responsable TEXT,
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.compagnies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  taux_commission NUMERIC(5,2) NOT NULL DEFAULT 15.00,
  contact TEXT,
  email TEXT,
  asaci_company_id TEXT,
  asaci_company_broker_id TEXT,
  asaci_partenariat_statut TEXT DEFAULT 'actif',
  asaci_api_key_configured BOOLEAN NOT NULL DEFAULT FALSE,
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 3. Profils utilisateurs (lié à auth.users de Supabase)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  telephone TEXT,
  profil user_profil NOT NULL DEFAULT 'courtier',
  agence_id UUID REFERENCES public.agences(id) ON DELETE SET NULL,
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. Paramètres du cabinet & configuration ASACI / Mobile Money
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.parametres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  raison_sociale TEXT NOT NULL DEFAULT 'MENTOR COURTAGE ASSURANCES',
  adresse TEXT DEFAULT 'Abidjan Plateau, Côte d''Ivoire',
  telephone TEXT DEFAULT '+225 27 20 00 00 00',
  email TEXT DEFAULT 'contact@mentor-courtage.ci',
  numero_agrement TEXT DEFAULT 'AGR-CIMA-CI-2024-084',
  taux_taxe NUMERIC(5,2) NOT NULL DEFAULT 14.50,
  commission_defaut NUMERIC(5,2) NOT NULL DEFAULT 15.00,
  asaci_actif BOOLEAN NOT NULL DEFAULT FALSE,
  asaci_mode TEXT NOT NULL DEFAULT 'simulator' CHECK (asaci_mode IN ('simulator', 'preprod', 'prod')),
  asaci_base_url TEXT NOT NULL DEFAULT 'https://horizon-broker.pp.asaci.tech/api/v1',
  asaci_workspace TEXT NOT NULL DEFAULT 'broker',
  asaci_identifiant TEXT DEFAULT '',
  asaci_broker_code TEXT DEFAULT '',
  mobile_money_actif BOOLEAN NOT NULL DEFAULT TRUE,
  mobile_money_endpoint TEXT DEFAULT '',
  mobile_money_callback TEXT DEFAULT '',
  operateurs TEXT[] NOT NULL DEFAULT ARRAY['wave', 'orange', 'mtn'],
  mentions_quittance TEXT DEFAULT 'Quittance officielle MENTOR COURTAGE — Cabinet agréé CIMA / ASACI.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. Clients (Souscripteurs & Assurés) et Apporteurs d'affaires
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom_complet TEXT NOT NULL,
  type_client client_type NOT NULL DEFAULT 'particulier',
  telephone TEXT NOT NULL,
  email TEXT,
  piece_type TEXT DEFAULT 'CNI',
  piece_numero TEXT,
  piece_url TEXT,
  adresse TEXT,
  ville TEXT DEFAULT 'Abidjan',
  asaci_subscriber_id TEXT,
  asaci_insured_id TEXT,
  agence_id UUID REFERENCES public.agences(id) ON DELETE SET NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  courtier_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.apporteurs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom_complet TEXT NOT NULL,
  code TEXT UNIQUE,
  telephone TEXT,
  email TEXT,
  taux_retrocession NUMERIC(5,2) NOT NULL DEFAULT 5.00,
  asaci_referrer_id TEXT,
  agence_id UUID REFERENCES public.agences(id) ON DELETE SET NULL,
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 6. Véhicules (enrichis pour référentiels ASACI Centurion)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vehicules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  immatriculation TEXT NOT NULL,
  marque TEXT NOT NULL,
  modele TEXT NOT NULL,
  categorie TEXT NOT NULL DEFAULT 'tourisme',
  usage TEXT NOT NULL DEFAULT 'prive',
  genre TEXT DEFAULT 'VP',
  energie TEXT DEFAULT 'ESSENCE',
  ville_circulation TEXT DEFAULT 'ABIDJAN',
  puissance_fiscale INTEGER DEFAULT 7,
  places INTEGER DEFAULT 5,
  valeur_neuve NUMERIC(14,2) DEFAULT 0,
  valeur_venale NUMERIC(14,2) DEFAULT 0,
  annee INTEGER,
  date_mise_en_circulation DATE,
  bonus_malus NUMERIC(5,2) DEFAULT 0,
  chassis TEXT,
  carte_grise_url TEXT,
  asaci_vehicle_id TEXT,
  actif BOOLEAN NOT NULL DEFAULT TRUE,
  agence_id UUID REFERENCES public.agences(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 7. Devis / Propositions ASACI
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.devis (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero TEXT UNIQUE NOT NULL,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  assure_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  apporteur_id UUID REFERENCES public.apporteurs(id) ON DELETE SET NULL,
  vehicule_id UUID REFERENCES public.vehicules(id) ON DELETE SET NULL,
  vehicule_ids UUID[] DEFAULT ARRAY[]::UUID[],
  compagnie_id UUID REFERENCES public.compagnies(id) ON DELETE SET NULL,
  compagnie_nom TEXT NOT NULL,
  formule TEXT NOT NULL DEFAULT 'tiers_simple',
  duree_mois INTEGER NOT NULL DEFAULT 12,
  duration_code TEXT DEFAULT '12M',
  prime_nette NUMERIC(14,2) NOT NULL DEFAULT 0,
  taxes NUMERIC(14,2) NOT NULL DEFAULT 0,
  accessoires NUMERIC(14,2) NOT NULL DEFAULT 0,
  prime_totale NUMERIC(14,2) NOT NULL DEFAULT 0,
  garanties JSONB NOT NULL DEFAULT '[]'::JSONB,
  decomposition_prime JSONB,
  reductions JSONB DEFAULT '[]'::JSONB,
  bonus_pourcentage NUMERIC(5,2) DEFAULT 0,
  source_tarif TEXT NOT NULL DEFAULT 'simulateur_local',
  statut devis_statut NOT NULL DEFAULT 'brouillon',
  date_validite DATE,
  courtier_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  agence_id UUID REFERENCES public.agences(id) ON DELETE SET NULL,
  notes TEXT,
  asaci_contract_id TEXT,
  asaci_proposition JSONB,
  asaci_paiement_url TEXT,
  asaci_statut TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 8. Polices / Contrats émis
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.polices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero TEXT UNIQUE NOT NULL,
  devis_id UUID REFERENCES public.devis(id) ON DELETE SET NULL,
  client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  assure_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  apporteur_id UUID REFERENCES public.apporteurs(id) ON DELETE SET NULL,
  vehicule_id UUID REFERENCES public.vehicules(id) ON DELETE SET NULL,
  compagnie_id UUID REFERENCES public.compagnies(id) ON DELETE SET NULL,
  compagnie_nom TEXT NOT NULL,
  formule TEXT NOT NULL,
  date_effet DATE NOT NULL,
  date_echeance DATE NOT NULL,
  prime_totale NUMERIC(14,2) NOT NULL DEFAULT 0,
  fractionnement TEXT NOT NULL DEFAULT 'comptant',
  commission_taux NUMERIC(5,2) NOT NULL DEFAULT 15.00,
  statut police_statut NOT NULL DEFAULT 'actif',
  asaci_contract_id TEXT,
  asaci_policy_number TEXT,
  courtier_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  agence_id UUID REFERENCES public.agences(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 9. Avenants ASACI Centurion (cycle complet : cotation, paiement, documents)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.avenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero TEXT UNIQUE NOT NULL,
  police_id UUID NOT NULL REFERENCES public.polices(id) ON DELETE CASCADE,
  type_avenant avenant_type NOT NULL,
  motif_code TEXT,
  motif_libelle TEXT,
  date_effet DATE NOT NULL,
  date_echeance DATE,
  prime_nette NUMERIC(14,2) NOT NULL DEFAULT 0,
  taxes NUMERIC(14,2) NOT NULL DEFAULT 0,
  prime_totale NUMERIC(14,2) NOT NULL DEFAULT 0,
  statut avenant_statut NOT NULL DEFAULT 'brouillon',
  asaci_endorsement_id TEXT,
  asaci_payment_url TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  documents JSONB NOT NULL DEFAULT '[]'::JSONB,
  courtier_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  agence_id UUID REFERENCES public.agences(id) ON DELETE SET NULL,
  observation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 10. Attestations digitales ASACI / Cabinet
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.attestations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero TEXT UNIQUE NOT NULL,
  police_id UUID NOT NULL REFERENCES public.polices(id) ON DELETE CASCADE,
  avenant_id UUID REFERENCES public.avenants(id) ON DELETE SET NULL,
  immatriculation TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'asaci',
  date_debut DATE NOT NULL,
  date_fin DATE NOT NULL,
  url_verification TEXT,
  pdf_url TEXT,
  asaci_attestation_id TEXT,
  statut TEXT NOT NULL DEFAULT 'emise',
  envoye_le TIMESTAMPTZ,
  canal TEXT,
  telephone TEXT,
  agence_id UUID REFERENCES public.agences(id) ON DELETE SET NULL,
  observation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 11. Échéances & Paiements
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.echeances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  police_id UUID NOT NULL REFERENCES public.polices(id) ON DELETE CASCADE,
  numero_quittance TEXT UNIQUE NOT NULL,
  date_echeance DATE NOT NULL,
  montant NUMERIC(14,2) NOT NULL DEFAULT 0,
  statut echeance_statut NOT NULL DEFAULT 'a_payer',
  date_paiement TIMESTAMPTZ,
  mode_paiement paiement_mode,
  relance_le TIMESTAMPTZ,
  relances INTEGER NOT NULL DEFAULT 0,
  agence_id UUID REFERENCES public.agences(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.paiements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  police_id UUID REFERENCES public.polices(id) ON DELETE SET NULL,
  avenant_id UUID REFERENCES public.avenants(id) ON DELETE SET NULL,
  echeance_id UUID REFERENCES public.echeances(id) ON DELETE SET NULL,
  montant NUMERIC(14,2) NOT NULL,
  mode paiement_mode NOT NULL DEFAULT 'guichet',
  reference TEXT UNIQUE NOT NULL,
  statut TEXT NOT NULL DEFAULT 'valide',
  telephone TEXT,
  asaci_payment_id TEXT,
  caissier_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  date_paiement TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  agence_id UUID REFERENCES public.agences(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 12. Portefeuille Commissions ASACI & Journal d'audit API
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.commissions_asaci (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asaci_commission_id TEXT,
  police_id UUID REFERENCES public.polices(id) ON DELETE SET NULL,
  compagnie_nom TEXT,
  montant NUMERIC(14,2) NOT NULL,
  statut TEXT NOT NULL DEFAULT 'disponible',
  type_operation TEXT NOT NULL DEFAULT 'commission' CHECK (type_operation IN ('commission', 'retrait')),
  moyen_reversement TEXT,
  reference TEXT,
  date_operation TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.asaci_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mode TEXT NOT NULL DEFAULT 'simulator',
  methode TEXT NOT NULL,
  chemin TEXT NOT NULL,
  statut_http INTEGER NOT NULL DEFAULT 200,
  succes BOOLEAN NOT NULL DEFAULT TRUE,
  latence_ms INTEGER DEFAULT 0,
  erreur_title TEXT,
  erreur_detail TEXT,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 13. Index de performance & triggers updated_at
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_clients_agence ON public.clients(agence_id);
CREATE INDEX IF NOT EXISTS idx_vehicules_client ON public.vehicules(client_id);
CREATE INDEX IF NOT EXISTS idx_vehicules_immat ON public.vehicules(immatriculation);
CREATE INDEX IF NOT EXISTS idx_devis_client ON public.devis(client_id);
CREATE INDEX IF NOT EXISTS idx_polices_client ON public.polices(client_id);
CREATE INDEX IF NOT EXISTS idx_polices_echeance ON public.polices(date_echeance);
CREATE INDEX IF NOT EXISTS idx_avenants_police ON public.avenants(police_id);
CREATE INDEX IF NOT EXISTS idx_echeances_statut_date ON public.echeances(statut, date_echeance);
CREATE INDEX IF NOT EXISTS idx_paiements_date ON public.paiements(date_paiement DESC);
CREATE INDEX IF NOT EXISTS idx_asaci_logs_created ON public.asaci_audit_logs(created_at DESC);

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DO $$
DECLARE tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'agences','compagnies','profiles','parametres','clients',
    'apporteurs','vehicules','devis','polices','avenants'
  ] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- Création automatique d'un profil à l'inscription Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, profil)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE((NEW.raw_user_meta_data->>'profil')::user_profil, 'courtier')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
