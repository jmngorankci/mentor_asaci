# Guide Fonctionnel & Manuel d'Utilisation — MENTOR COURTAGE Web V3.0

**Plateforme de Gestion de Cabinet de Courtage Automobile & Souscription ASACI Centurion v1.0**  
*Stack technique : Next.js 15 (App Router, TypeScript) · Supabase (PostgreSQL, Auth, RLS, Storage) · API Centurion ASACI (HMAC-SHA256)*

---

## Table des matières

1. [Présentation générale & Architecture](#1-présentation-générale--architecture)
2. [Profils utilisateurs, Rôles & Sécurité](#2-profils-utilisateurs-rôles--sécurité)
3. [Connexion & Authentification (`/login`)](#3-connexion--authentification-login)
4. [Pilotage : Tableau de bord & Reporting (`/`, `/reporting`)](#4-pilotage--tableau-de-bord--reporting--reporting)
5. [Portefeuille : Clients, Véhicules & Apporteurs (`/clients`)](#5-portefeuille--clients-véhicules--apporteurs-clients)
6. [Devis, Tarification & Conversion en Police (`/devis`)](#6-devis-tarification--conversion-en-police-devis)
7. [Gestion des Polices Actives (`/polices`)](#7-gestion-des-polices-actives-polices)
8. [Souscription ASACI Centurion v1.0 en 5 étapes (`/asaci`)](#8-souscription-asaci-centurion-v10-en-5-étapes-asaci)
9. [Gestion complète des Avenants ASACI (`/avenants`)](#9-gestion-complète-des-avenants-asaci-avenants)
10. [Portefeuille Commissions & Partenariats Compagnies (`/commissions`)](#10-portefeuille-commissions--partenariats-compagnies-commissions)
11. [Attestations Digitales (`/attestations`)](#11-attestations-digitales-attestations)
12. [Échéances, Quittances & Relances (`/echeances`)](#12-échéances-quittances--relances-echeances)
13. [Journal des Encaissements & Export CSV (`/encaissements`)](#13-journal-des-encaissements--export-csv-encaissements)
14. [Espace Client & Mobile Money (`/espace-client`)](#14-espace-client--mobile-money-espace-client)
15. [Administration : Paramètres, Utilisateurs & Audit ASACI (`/parametres`)](#15-administration--paramètres-utilisateurs--audit-asaci-parametres)
16. [Parcours de Formation Pratique (Exercices guidés)](#16-parcours-de-formation-pratique-exercices-guidés)
17. [Guide de Passage en Production (ASACI, Mobile Money, SMS)](#17-guide-de-passage-en-production-asaci-mobile-money-sms)

---

## 1. Présentation générale & Architecture

**MENTOR COURTAGE Web V3.0** centralise l'ensemble du cycle de vie d'un cabinet de courtage en assurance automobile en Côte d'Ivoire, de la prospection client jusqu'à l'émission des attestations digitales ASACI, la gestion des avenants, l'encaissement des primes et le suivi des commissions.

### Points forts de l'architecture
- **Base de données temps réel (Supabase PostgreSQL)** : 15 tables relationnelles sécurisées par **Row Level Security (RLS)**, avec stockage des justificatifs dans le bucket `mentor-documents`.
- **Intégration native ASACI Centurion v1.0** : signature cryptographique **HMAC-SHA256** exécutée strictement côté serveur (`/api/asaci`), sans exposition du secret API dans le navigateur.
- **Mode Double (Simulateur / Live)** :
  - *Simulateur Centurion réaliste* actif par défaut tant que les clés ASACI ne sont pas saisies (idéal pour la formation des équipes).
  - *Bascule instantanée* vers la Préproduction (`horizon-broker.pp.asaci.tech/api/v1`) ou la Production dès que `ASACI_API_KEY_ID` et `ASACI_API_SECRET` sont renseignés dans `.env.local`.
- **Indicateurs temps réel dans l'en-tête** :
  - Badge **`ASACI : Simulateur Centurion`** / **`PREPROD`** / **`PROD`**
  - Badge **`Base : Supabase Live`** (vert lorsque les tables PostgreSQL sont connectées)

---

## 2. Profils utilisateurs, Rôles & Sécurité

L'application gère **5 profils métier** avec cloisonnement par rôle et par agence :

| Profil | Périmètre & Permissions clés |
|---|---|
| **Directeur** *(Admin)* | Accès total à toutes les agences, paramétrage cabinet & ASACI, création/activation/désactivation des comptes utilisateurs, journal d'audit, retrait des commissions. |
| **Responsable d'agence** | Pilotage de son agence, validation de la production, suivi des échéances, encaissements, consultation des commissions. |
| **Courtier** | Gestion des clients, véhicules, apporteurs, tarification & devis, souscription ASACI, cotation d'avenants, émission/envoi d'attestations. |
| **Caissier** | Suivi des échéances, encaissements guichet / Mobile Money / virements, relances clients, export CSV comptable. |
| **Client** | Accès restreint à l'**Espace Client** (`/espace-client`) : consultation de ses polices, téléchargement de ses attestations digitales et règlement de ses échéances par Mobile Money. |

---

## 3. Connexion & Authentification (`/login`)

- **Écran d'authentification MENTOR COURTAGE** : identité bleu nuit / or, visuel plein écran (pont d'Abidjan, conseiller & client), formulaire aligné à droite.
- **Connexion** : authentification par e-mail et mot de passe via **Supabase Auth**.
- **Création de compte** : inscription rapide avec sélection du profil et confirmation automatique via `/api/auth/signup`.
- **Sécurité des accès** : un compte désactivé par le Directeur depuis *Paramètres → Utilisateurs & Accès* est immédiatement bloqué côté Supabase Auth.

---

## 4. Pilotage : Tableau de bord & Reporting (`/`, `/reporting`)

### Tableau de bord (`/`)
- **4 KPIs en temps réel** calculés directement depuis Supabase :
  1. *Production portefeuille* (cumul primes TTC + nombre de polices actives)
  2. *Encaissements validés* (total encaissé + nombre de transactions)
  3. *Solde commissions ASACI* (montant disponible au reversement)
  4. *Échéances en retard* (montant impayé + nombre de quittances à relancer)
- **Graphique d'évolution sur 6 mois** : courbes comparatives *Primes émises* vs *Commissions* calculées dynamiquement sur les polices réelles.
- **Centre d'alertes prioritaires** : attestations à transmettre, avenants en cours, quittances en retard, polices suivies.
- **Tableau des échéances prioritaires** à encaisser ou relancer.
- **Raccourcis rapides** : *Nouvel avenant* et *Souscription ASACI*.

### Reporting & Analyses (`/reporting`)
- **Graphique en barres par compagnie partenaire** (NSIA, SUNU, SanlamAllianz, AXA CI, Leadway) : primes émises vs commissions prévisionnelles.
- **Performance consolidée par agence** (Abidjan Plateau, Cocody, Bouaké Centre, San-Pédro Port).

---

## 5. Portefeuille : Clients, Véhicules & Apporteurs (`/clients`)

Interface à **3 onglets** avec recherche instantanée multi-critères (nom, téléphone, pièce, immatriculation, n° châssis) :

1. **Clients / Souscripteurs** :
   - Particulier, Entreprise / Flotte, Taxi & Transporteur.
   - Coordonnées, pièce d'identité (CNI / Passeport / RCCM), agence de rattachement et identifiant synchronisé `asaci_subscriber_id`.
2. **Véhicules** :
   - Immatriculation, n° de châssis (VIN), marque, modèle, catégorie (Tourisme, Utilitaire, Poids lourd, Taxi/VTC, Moto), usage, énergie (Essence, Diesel, Hybride, Électrique), puissance fiscale (CV), nombre de places, année, valeur neuve et ID `asaci_vehicle_id`.
3. **Apporteurs d'affaires** :
   - Nom / cabinet, code apporteur, taux de rétrocession (%), contact et identifiant `asaci_referrer_id` utilisé dans les propositions Centurion.

---

## 6. Devis, Tarification & Conversion en Police (`/devis`)

- **Simulateur dynamique** : appel au moteur de tarification `/provider/pricing/calculate` (ASACI Centurion / Simulateur).
- **Paramètres tarifaires** : client, véhicule, compagnie, apporteur d'affaires (optionnel), formule (*Tiers Simple*, *Tiers Étendu*, *Tous Risques Premium*), durée (`1M`, `3M`, `6M`, `12M`), **bonus (%)** et **réduction commerciale (%)**.
- **Décomposition complète de la prime** : Prime nette, Accessoires, FGA, Taxes CIMA (14,5 %), détail garantie par garantie et Prime totale TTC.
- **Conversion en police en 1 clic** :
  - Choix du **fractionnement** : *Comptant (1 échéance)*, *Semestriel (2 échéances)* ou *Trimestriel (4 échéances)*.
  - Création séquentielle garantie dans Supabase :
    1. Enregistrement de la **Police** (`POL-2026-...`)
    2. Mise à jour du devis en statut **`converti`**
    3. Génération automatique des **Échéances & Quittances** (`QUI-...`)
    4. Génération automatique de l'**Attestation digitale** (`ATT-ASACI-2026-...`)

---

## 7. Gestion des Polices Actives (`/polices`)

- Liste complète du portefeuille avec recherche (n° police, client, immatriculation, compagnie, n° police ASACI) et filtre par statut (*En cours*, *Suspendue*, *Résiliée*).
- Affichage des périodes de validité, formules, primes TTC et références ASACI.
- **Actions rapides par ligne** :
  - **Avenant** : ouvre le module Avenants pré-ciblé sur la police.
  - **Attestations** : accès direct aux attestations digitales liées.

---

## 8. Souscription ASACI Centurion v1.0 en 5 étapes (`/asaci`)

Parcours guidé 100 % conforme à la documentation officielle `https://docs-souscription.asaci.tech/docs/souscription/parcours` :

1. **Étape 1 — Partenariat & Parties** :
   - Sélection du partenariat compagnie (`companyBrokerId`) et de la durée (`durationCode`).
   - **OCR Pièce d'identité (CNI / Passeport)** : pré-remplissage automatique du souscripteur (`/provider/pieces/identity-card/subscriber`).
   - Option **Assuré principal différent du souscripteur** (`insuredId`) et rattachement d'un **Apporteur d'affaires** (`referreId`).
2. **Étape 2 — Véhicules & OCR Carte Grise** :
   - **OCR Carte Grise** (`/provider/vehicles/registration-card`) : extraction automatique de l'immatriculation, marque, modèle, châssis (VIN), puissance fiscale, places et énergie.
   - Complétion des champs référentiels ASACI.
3. **Étape 3 — Garanties, Bonus, Réductions & Simulation** :
   - Choix de la formule, application du bonus et des réductions commerciales.
   - **Détection automatique de dépassement d'âge** (véhicule > 10 ans en Tous Risques) avec case d'autorisation de **levée de dépassement d'âge**.
   - Décomposition transparente de la prime TTC (RC, DR, Incendie, Vol, BDG, DTA, Assistance, FGA, Taxes).
4. **Étape 4 — Proposition & Paiement** :
   - Création de la proposition ASACI en statut `DRAFT` (`POST /provider/contracts`).
   - Génération du **lien de paiement ASACI** (`POST /provider/contracts/{id}/pay`).
5. **Étape 5 — Émission, Attestation & Synchronisation** :
   - Validation du règlement, génération de l'attestation digitale officielle (`ATT-ASACI-2026-...`) et synchronisation automatique dans le portefeuille Supabase (Client, Véhicule, Devis, Police, Quittance, Attestation).

---

## 9. Gestion complète des Avenants ASACI (`/avenants`)

Couvre les **14 types d'avenants** exposés par l'API Centurion v1.0 (cycle complet : sélection police → cotation `PATCH /provider/contracts/{id}/endorsements` → paiement `POST /provider/endorsements/{id}/pay` → émission) :

| Catégorie | Types d'avenants pris en charge |
|---|---|
| **Durée & Reconduction** | Renouvellement (`RENEWAL`), Prorogation (`EXTENSION`) |
| **Flotte & Véhicules** | Incorporation de véhicules (`VEHICLE_INCORPORATION`), Retrait de véhicules avec ristourne (`VEHICLE_WITHDRAWAL`), Changement d'immatriculation (`REGISTRATION_CHANGE`) |
| **Parties & Contrat** | Modification polyvalente (`MODIFICATION`), Changement d'assuré (`INSURED_CHANGE`), Changement d'apporteur (`REFERRER_CHANGE`) |
| **Suspension & Reprise** | Suspension (`SUSPENSION`), Remise en vigueur normale (`REINSTATEMENT_NORMAL`), Remise en vigueur avec prorogation (`REINSTATEMENT_EXTENSION`), Remise en vigueur avec ristourne (`REINSTATEMENT_REFUND`) |
| **Fin de contrat** | Résiliation avec ristourne (`TERMINATION`), Demande d'annulation (`CANCELLATION_REQUEST`) |

*Les changements d'état (suspension, résiliation, remise en vigueur) mettent automatiquement à jour le statut de la police concernée.*

---

## 10. Portefeuille Commissions & Partenariats Compagnies (`/commissions`)

- **Portefeuille Commissions ASACI** :
  - KPIs : *Solde disponible*, *Commissions cumulées*, *Total reversé*.
  - **Demande de retrait de commissions** (`/provider/commissions/withdrawals`) vers compte bancaire (SGBCI, NSIA Banque) ou Wave Business.
  - Historique complet des crédits de commissions et des retraits.
- **Partenariats Compagnies & Clés API** :
  - Liste des compagnies partenaires avec leur lien Centurion (`companyBrokerId`), taux de commission et état de la clé API.
  - Acceptation d'invitations de partenariat en 1 clic (`POST /provider/companies/{id}/accept`).

---

## 11. Attestations Digitales (`/attestations`)

- Suivi centralisé de toutes les attestations émises (ASACI Live, Simulateur, Cabinet).
- Numéro officiel, police associée, véhicule, période de validité et statut (*À transmettre* / *Envoyée*).
- **Vérification officielle** via lien QR / URL ASACI (`verif.asaci.tech/...`).
- **Transmission client** : enregistrement de l'envoi par **WhatsApp**, **SMS** ou **E-mail** avec traçabilité de la date et du destinataire.

---

## 12. Échéances, Quittances & Relances (`/echeances`)

- Filtres rapides : *Toutes*, *En retard*, *À payer*, *Payées*.
- **Relance client** : incrémentation du compteur de relances et horodatage de la dernière relance dans Supabase.
- **Encaissement multi-canaux** : validation d'un règlement en **Wave**, **Orange Money**, **MTN MoMo**, **Guichet (espèces/chèque)**, **Virement bancaire** ou **Lien de paiement ASACI**, créant automatiquement l'écriture comptable dans le Journal des Encaissements.

---

## 13. Journal des Encaissements & Export CSV (`/encaissements`)

- Indicateurs consolidés : *Total encaissé* et part *Mobile Money* (Wave, Orange Money, MTN MoMo).
- Liste chronologique complète : référence de transaction, date, client, police, mode de paiement, montant et agence.
- **Export CSV comptable** en 1 clic (`encaissements-mentor-AAAA-MM-JJ.csv`) directement exploitable dans Excel.

---

## 14. Espace Client & Mobile Money (`/espace-client`)

Portail dédié aux assurés disposant d'un compte `client` :
- Consultation des **polices actives** et de leurs dates d'échéance.
- Accès direct et téléchargement des **attestations digitales ASACI** (QR Code vérifié).
- Suivi des **échéances à payer** et règlement rapide par **Mobile Money** (Wave, Orange Money, MTN MoMo).

---

## 15. Administration : Paramètres, Utilisateurs & Audit ASACI (`/parametres`)

Réservé au profil **Directeur**, organisé en **3 onglets** :

1. **Cabinet & ASACI** :
   - Raison sociale, n° d'agrément CIMA, téléphone, taux de taxe (14,5 %), commission par défaut, mentions légales des quittances.
   - Environnement ASACI (*Simulateur*, *Préproduction*, *Production*), URL de base, `X-Workspace`, `X-Broker-Code` et bouton **Tester** (appel réel `/provider/lnk-broker-companies`).
2. **Utilisateurs & Accès** :
   - Liste en direct des comptes **Supabase Auth + Profiles** (nom, e-mail, rôle, agence, statut, dernière connexion).
   - **Créer un utilisateur** (confirmation immédiate), **Modifier** (rôle, agence, téléphone, réinitialisation mot de passe), **Activer / Désactiver en 1 clic** (blocage effectif côté Supabase Auth) et **Supprimer**.
3. **Journal d'audit ASACI** :
   - Traçabilité complète de chaque appel API Centurion (mode, méthode HTTP, endpoint, code retour, latence en ms, erreurs RFC 7807 et horodatage).

---

## 16. Parcours de Formation Pratique (Exercices guidés)

Pour former un nouveau collaborateur en **45 minutes** :

- **Exercice 1 (Courtier — 10 min) :** Créer un client, lui rattacher un véhicule et un apporteur dans `/clients`.
- **Exercice 2 (Courtier — 10 min) :** Établir un devis dans `/devis`, simuler la prime avec 10 % de bonus, puis le convertir en police avec fractionnement *Semestriel* → vérifier l'apparition dans `/polices`, `/echeances` et `/attestations`.
- **Exercice 3 (Courtier — 10 min) :** Réaliser une souscription complète de bout en bout dans `/asaci` (OCR CNI → OCR Carte Grise → Simulation garanties → Proposition → Paiement & Attestation).
- **Exercice 4 (Courtier — 5 min) :** Coter un avenant *Changement d'immatriculation* puis un *Renouvellement* dans `/avenants`.
- **Exercice 5 (Caissier — 5 min) :** Relancer une échéance, l'encaisser en Wave dans `/echeances`, puis exporter le journal CSV dans `/encaissements`.
- **Exercice 6 (Directeur — 5 min) :** Créer un compte courtier, le désactiver puis le réactiver dans `/parametres`, consulter le journal d'audit ASACI et simuler un retrait de commissions dans `/commissions`.

---

## 17. Guide de Passage en Production (ASACI, Mobile Money, SMS)

| Intégration | Action requise pour la mise en production |
|---|---|
| **Supabase** | Déjà connecté et opérationnel (`tkfjqqeuqbmefldtlvqp.supabase.co`). Penser à configurer les **Redirect URLs** et un **Custom SMTP** pour les e-mails en production. |
| **ASACI Centurion** | Renseigner `ASACI_MODE=preprod` (puis `prod`), `ASACI_API_KEY_ID`, `ASACI_API_SECRET` et `ASACI_BROKER_CODE` dans `.env.local` (ou les variables d'environnement Vercel). |
| **Mobile Money réel** | Choisir un agrégateur CI (CinetPay, PayDunya, Wave Business) et brancher la route `/api/payments/mobile-money` + webhook de confirmation. |
| **SMS / WhatsApp / E-mail** | Choisir un fournisseur (Orange SMS CI, Twilio, Meta WhatsApp Cloud API, Brevo/Resend) et brancher `/api/notifications/send`. |
