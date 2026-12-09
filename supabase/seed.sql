-- ==============================================================================
-- MENTOR COURTAGE V3.0 — Données initiales (Seed Côte d'Ivoire / ASACI)
-- ==============================================================================

INSERT INTO public.parametres (
  raison_sociale, adresse, telephone, email, numero_agrement,
  taux_taxe, commission_defaut, asaci_actif, asaci_mode, asaci_base_url, asaci_workspace
)
VALUES (
  'MENTOR COURTAGE ASSURANCES',
  'Immeuble Les Harmonies, Abidjan Plateau, Côte d''Ivoire',
  '+225 27 20 31 45 00',
  'contact@mentor-courtage.ci',
  'AGR-CIMA-CI-2024-084',
  14.50,
  15.00,
  TRUE,
  'simulator',
  'https://horizon-broker.pp.asaci.tech/api/v1',
  'broker'
)
ON CONFLICT DO NOTHING;

INSERT INTO public.agences (nom, code, ville, telephone, email, responsable) VALUES
  ('Abidjan Plateau', 'ABJ-PLT', 'Abidjan', '+225 27 20 31 45 01', 'plateau@mentor-courtage.ci', 'Kouamé Jean-Marc'),
  ('Abidjan Cocody', 'ABJ-COC', 'Abidjan', '+225 27 22 44 12 08', 'cocody@mentor-courtage.ci', 'Bamba Mariam'),
  ('Bouaké Centre', 'BKE-CTR', 'Bouaké', '+225 27 31 63 22 10', 'bouake@mentor-courtage.ci', 'Koné Seydou'),
  ('San-Pédro Port', 'SPD-PRT', 'San-Pédro', '+225 27 34 71 09 44', 'sanpedro@mentor-courtage.ci', 'Guei Patrice')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.compagnies (nom, code, taux_commission, contact, email, asaci_company_id, asaci_company_broker_id, asaci_api_key_configured) VALUES
  ('NSIA Assurances', 'NSIA', 16.00, '+225 27 20 25 98 00', 'partenaires@nsia.ci', 'cmp_nsia_ci', 'lnk_brk_nsia_001', TRUE),
  ('SUNU Assurances IARD', 'SUNU', 15.00, '+225 27 20 25 18 18', 'courtage@sunu-group.com', 'cmp_sunu_ci', 'lnk_brk_sunu_002', TRUE),
  ('SanlamAllianz CI', 'SANLAM', 14.50, '+225 27 20 30 40 00', 'brokers@sanlamallianz.ci', 'cmp_sanlam_ci', 'lnk_brk_sanlam_003', TRUE),
  ('AXA Côte d''Ivoire', 'AXA', 15.50, '+225 27 20 21 30 30', 'distribution@axa.ci', 'cmp_axa_ci', 'lnk_brk_axa_004', TRUE),
  ('Leadway Assurance CI', 'LEADWAY', 16.50, '+225 27 20 22 77 00', 'courtage@leadway.ci', 'cmp_leadway_ci', 'lnk_brk_leadway_005', FALSE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.apporteurs (nom_complet, code, telephone, email, taux_retrocession, asaci_referrer_id) VALUES
  ('Cabinet Horizon Auto', 'APP-001', '+225 07 08 11 22 33', 'horizon.auto@gmail.com', 5.00, 'ref_asaci_001'),
  ('Koffi Ange-Éric', 'APP-002', '+225 05 44 90 12 18', 'koffi.apporteur@gmail.com', 4.50, 'ref_asaci_002'),
  ('Ivoire Flotte Conseil', 'APP-003', '+225 01 40 77 88 99', 'flotte@ivoireconseil.ci', 6.00, 'ref_asaci_003')
ON CONFLICT (code) DO NOTHING;
