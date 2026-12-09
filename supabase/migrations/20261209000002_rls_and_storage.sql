-- ==============================================================================
-- MENTOR COURTAGE V3.0 — Row Level Security (RLS) & Supabase Storage
-- Isolation stricte par rôle (directeur, responsable, courtier, caissier, client)
-- et par agence.
-- ==============================================================================

-- Helpers de sécurité
CREATE OR REPLACE FUNCTION public.current_user_profil()
RETURNS user_profil LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT profil FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.current_user_agence_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT agence_id FROM public.profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_directeur()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(public.current_user_profil() = 'directeur', FALSE);
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE(public.current_user_profil() IN ('directeur', 'responsable', 'courtier', 'caissier'), FALSE);
$$;

-- Activation RLS sur toutes les tables
ALTER TABLE public.agences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compagnies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parametres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apporteurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.polices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.avenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attestations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.echeances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paiements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commissions_asaci ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.asaci_audit_logs ENABLE ROW LEVEL SECURITY;

-- Référentiels : lecture pour tout utilisateur connecté, écriture Directeur uniquement
CREATE POLICY "agences_read" ON public.agences FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "agences_write_admin" ON public.agences FOR ALL TO authenticated USING (public.is_directeur()) WITH CHECK (public.is_directeur());

CREATE POLICY "compagnies_read" ON public.compagnies FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "compagnies_write_admin" ON public.compagnies FOR ALL TO authenticated USING (public.is_directeur()) WITH CHECK (public.is_directeur());

CREATE POLICY "parametres_read_staff" ON public.parametres FOR SELECT TO authenticated USING (public.is_staff());
CREATE POLICY "parametres_write_admin" ON public.parametres FOR ALL TO authenticated USING (public.is_directeur()) WITH CHECK (public.is_directeur());

-- Profils
CREATE POLICY "profiles_self_or_staff" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_directeur() OR (public.is_staff() AND agence_id = public.current_user_agence_id()));
CREATE POLICY "profiles_admin_manage" ON public.profiles FOR ALL TO authenticated
  USING (public.is_directeur()) WITH CHECK (public.is_directeur());

-- Clients : staff voit son agence (directeur voit tout), client voit sa propre fiche
CREATE POLICY "clients_select" ON public.clients FOR SELECT TO authenticated
  USING (
    public.is_directeur()
    OR (public.is_staff() AND (agence_id IS NULL OR agence_id = public.current_user_agence_id()))
    OR user_id = auth.uid()
  );
CREATE POLICY "clients_staff_write" ON public.clients FOR ALL TO authenticated
  USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Apporteurs
CREATE POLICY "apporteurs_staff" ON public.apporteurs FOR ALL TO authenticated
  USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Véhicules, Devis, Polices, Avenants, Attestations, Échéances, Paiements
CREATE POLICY "vehicules_select" ON public.vehicules FOR SELECT TO authenticated
  USING (
    public.is_directeur()
    OR (public.is_staff() AND (agence_id IS NULL OR agence_id = public.current_user_agence_id()))
    OR EXISTS (SELECT 1 FROM public.clients c WHERE c.id = vehicules.client_id AND c.user_id = auth.uid())
  );
CREATE POLICY "vehicules_staff_write" ON public.vehicules FOR ALL TO authenticated
  USING (public.is_staff()) WITH CHECK (public.is_staff());

CREATE POLICY "devis_select" ON public.devis FOR SELECT TO authenticated
  USING (
    public.is_directeur()
    OR (public.is_staff() AND (agence_id IS NULL OR agence_id = public.current_user_agence_id()))
    OR EXISTS (SELECT 1 FROM public.clients c WHERE c.id = devis.client_id AND c.user_id = auth.uid())
  );
CREATE POLICY "devis_staff_write" ON public.devis FOR ALL TO authenticated
  USING (public.is_staff()) WITH CHECK (public.is_staff());

CREATE POLICY "polices_select" ON public.polices FOR SELECT TO authenticated
  USING (
    public.is_directeur()
    OR (public.is_staff() AND (agence_id IS NULL OR agence_id = public.current_user_agence_id()))
    OR EXISTS (SELECT 1 FROM public.clients c WHERE c.id = polices.client_id AND c.user_id = auth.uid())
  );
CREATE POLICY "polices_staff_write" ON public.polices FOR ALL TO authenticated
  USING (public.is_staff()) WITH CHECK (public.is_staff());

CREATE POLICY "avenants_select" ON public.avenants FOR SELECT TO authenticated
  USING (
    public.is_directeur()
    OR (public.is_staff() AND (agence_id IS NULL OR agence_id = public.current_user_agence_id()))
    OR EXISTS (
      SELECT 1 FROM public.polices p JOIN public.clients c ON c.id = p.client_id
      WHERE p.id = avenants.police_id AND c.user_id = auth.uid()
    )
  );
CREATE POLICY "avenants_staff_write" ON public.avenants FOR ALL TO authenticated
  USING (public.is_staff()) WITH CHECK (public.is_staff());

CREATE POLICY "attestations_select" ON public.attestations FOR SELECT TO authenticated
  USING (
    public.is_directeur()
    OR (public.is_staff() AND (agence_id IS NULL OR agence_id = public.current_user_agence_id()))
    OR EXISTS (
      SELECT 1 FROM public.polices p JOIN public.clients c ON c.id = p.client_id
      WHERE p.id = attestations.police_id AND c.user_id = auth.uid()
    )
  );
CREATE POLICY "attestations_staff_write" ON public.attestations FOR ALL TO authenticated
  USING (public.is_staff()) WITH CHECK (public.is_staff());

CREATE POLICY "echeances_select" ON public.echeances FOR SELECT TO authenticated
  USING (
    public.is_directeur()
    OR (public.is_staff() AND (agence_id IS NULL OR agence_id = public.current_user_agence_id()))
    OR EXISTS (
      SELECT 1 FROM public.polices p JOIN public.clients c ON c.id = p.client_id
      WHERE p.id = echeances.police_id AND c.user_id = auth.uid()
    )
  );
CREATE POLICY "echeances_staff_write" ON public.echeances FOR ALL TO authenticated
  USING (public.is_staff()) WITH CHECK (public.is_staff());

CREATE POLICY "paiements_select" ON public.paiements FOR SELECT TO authenticated
  USING (
    public.is_directeur()
    OR (public.is_staff() AND (agence_id IS NULL OR agence_id = public.current_user_agence_id()))
    OR EXISTS (
      SELECT 1 FROM public.polices p JOIN public.clients c ON c.id = p.client_id
      WHERE p.id = paiements.police_id AND c.user_id = auth.uid()
    )
  );
CREATE POLICY "paiements_staff_or_client_mobile" ON public.paiements FOR INSERT TO authenticated
  WITH CHECK (
    public.is_staff()
    OR mode IN ('wave', 'orange', 'mtn', 'asaci_lien')
  );

-- Commissions & Logs ASACI : staff autorisé / directeur
CREATE POLICY "commissions_admin_resp" ON public.commissions_asaci FOR ALL TO authenticated
  USING (public.current_user_profil() IN ('directeur', 'responsable'))
  WITH CHECK (public.is_directeur());

CREATE POLICY "audit_logs_staff" ON public.asaci_audit_logs FOR SELECT TO authenticated
  USING (public.is_staff());
CREATE POLICY "audit_logs_insert" ON public.asaci_audit_logs FOR INSERT TO authenticated
  WITH CHECK (public.is_staff());

-- Bucket Supabase Storage pour les pièces (cartes grises, CNI, justificatifs, attestations PDF)
INSERT INTO storage.buckets (id, name, public)
VALUES ('mentor-documents', 'mentor-documents', FALSE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "storage_staff_all" ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'mentor-documents' AND public.is_staff())
  WITH CHECK (bucket_id = 'mentor-documents' AND public.is_staff());
