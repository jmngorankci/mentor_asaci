# MENTOR COURTAGE — Web V3.0 (Next.js + Supabase + ASACI Centurion v1.0)

Application de gestion de cabinet de courtage automobile en Côte d'Ivoire, redéveloppée avec **Next.js 15 (App Router, TypeScript)**, **Tailwind CSS v4**, **Supabase (PostgreSQL + Auth + RLS + Storage)** et une intégration complète de l'**API Plateforme Souscription Centurion v1.0** (`https://docs-souscription.asaci.tech/`).

---

## Démarrage rapide (Mode Démo + Simulateur ASACI)

Aucune clé Supabase ni ASACI n'est requise pour tester l'application complète immédiatement :

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).
- Le sélecteur de profil en haut à droite permet de tester instantanément les 5 rôles (`Directeur`, `Responsable d'agence`, `Courtier`, `Caissier`, `Client`).
- Toutes les opérations ASACI (OCR CNI, OCR Carte Grise, tarification, propositions, paiements, 14 types d'avenants, portefeuille commissions, partenariats) fonctionnent en **Simulateur Centurion réaliste** avec traçabilité dans **Paramètres & Audit**.

---

## Passer en mode réel : Supabase

1. Créez un projet sur [supabase.com](https://supabase.com).
2. Copiez `.env.example` en `.env.local` et renseignez :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Dans l'éditeur SQL Supabase (ou via `supabase db push`), exécutez dans l'ordre :
   1. `supabase/migrations/20261209000001_initial_schema.sql` (15 tables + enums + triggers)
   2. `supabase/migrations/20261209000002_rls_and_storage.sql` (politiques RLS par rôle/agence + bucket `mentor-documents`)
   3. `supabase/seed.sql` (agences, compagnies partenaires, apporteurs, paramètres cabinet)

---

## Passer en mode réel : API ASACI Centurion v1.0

Renseignez dans `.env.local` (strictement côté serveur) :

```env
ASACI_MODE=preprod
ASACI_BASE_URL=https://horizon-broker.pp.asaci.tech/api/v1
ASACI_WORKSPACE=broker
ASACI_API_KEY_ID=votre_key_id
ASACI_API_SECRET=votre_secret_hmac
ASACI_BROKER_CODE=votre_code_courtier
```

Toutes les requêtes sont signées côté serveur en **HMAC-SHA256** (`X-Workspace`, `X-Api-Key`, `X-Timestamp`, `X-Nonce`, `X-Signature`, `X-Broker-Code`) via `src/lib/asaci/client.ts` et `src/app/api/asaci/route.ts`.
