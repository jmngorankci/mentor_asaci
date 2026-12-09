"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Edit3, Power, RefreshCw, Trash2, UserPlus, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { PROFILS } from "@/lib/options";
import { formatDateFR } from "@/lib/format";
import type { UserProfil } from "@/lib/types";
import { Badge, Button, Card, Modal } from "@/components/ui/primitives";

interface ManagedUser {
  id: string;
  email: string;
  full_name: string;
  profil: UserProfil;
  telephone: string;
  agence_id: string | null;
  agence_nom: string;
  actif: boolean;
  email_confirmed: boolean;
  last_sign_in_at: string | null;
  created_at: string;
}

export function UtilisateursPanel() {
  const { agences } = useStore();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Create modal
  const [openCreate, setOpenCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    full_name: "",
    email: "",
    password: "",
    profil: "courtier" as UserProfil,
    agence_id: agences[0]?.id || "",
    telephone: "+225 ",
  });

  // Edit modal
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [editForm, setEditForm] = useState({
    full_name: "",
    profil: "courtier" as UserProfil,
    agence_id: "",
    telephone: "",
    actif: true,
    new_password: "",
  });

  async function charger() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      const json = await res.json();
      if (json.ok) {
        setUsers(json.users || []);
      } else {
        toast.error(json.error || "Impossible de charger les utilisateurs.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  async function creerUtilisateur(e: React.FormEvent) {
    e.preventDefault();
    setBusyId("create");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(createForm),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error || "Création impossible.");
        return;
      }
      toast.success(`Compte ${createForm.email} créé et activé.`);
      setOpenCreate(false);
      setCreateForm({
        full_name: "",
        email: "",
        password: "",
        profil: "courtier",
        agence_id: agences[0]?.id || "",
        telephone: "+225 ",
      });
      await charger();
    } finally {
      setBusyId(null);
    }
  }

  async function toggleActif(u: ManagedUser) {
    setBusyId(u.id);
    try {
      const nextActif = !u.actif;
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: u.id, actif: nextActif }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error || "Action impossible.");
        return;
      }
      toast.success(nextActif ? `Compte ${u.email} activé.` : `Compte ${u.email} désactivé (connexion bloquée).`);
      await charger();
    } finally {
      setBusyId(null);
    }
  }

  function openEditModal(u: ManagedUser) {
    setEditing(u);
    setEditForm({
      full_name: u.full_name,
      profil: u.profil,
      agence_id: u.agence_id || "",
      telephone: u.telephone || "",
      actif: u.actif,
      new_password: "",
    });
  }

  async function enregistrerModification(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusyId(editing.id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          full_name: editForm.full_name,
          profil: editForm.profil,
          agence_id: editForm.agence_id || null,
          telephone: editForm.telephone,
          actif: editForm.actif,
          new_password: editForm.new_password || undefined,
        }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error || "Mise à jour impossible.");
        return;
      }
      toast.success(`Compte ${editing.email} mis à jour.`);
      setEditing(null);
      await charger();
    } finally {
      setBusyId(null);
    }
  }

  async function supprimerUtilisateur(u: ManagedUser) {
    if (!window.confirm(`Supprimer définitivement le compte ${u.email} ?`)) return;
    setBusyId(u.id);
    try {
      const res = await fetch(`/api/admin/users?id=${encodeURIComponent(u.id)}`, { method: "DELETE" });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error || "Suppression impossible.");
        return;
      }
      toast.success(`Compte ${u.email} supprimé.`);
      await charger();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Comptes utilisateurs Supabase</h2>
          <p className="text-xs text-slate-500">
            Créez, modifiez les rôles/agences, réinitialisez les mots de passe ou activez/désactivez les accès.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={charger} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualiser
          </Button>
          <Button variant="gold" size="sm" onClick={() => setOpenCreate(true)}>
            <UserPlus className="h-3.5 w-3.5" />
            Nouvel utilisateur
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Utilisateur</th>
                <th className="px-6 py-3">Rôle / Profil</th>
                <th className="px-6 py-3">Agence</th>
                <th className="px-6 py-3">Statut</th>
                <th className="px-6 py-3">Dernière connexion</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-xs text-slate-500">
                    Chargement des comptes Supabase...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-xs text-slate-500">
                    Aucun compte utilisateur enregistré.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-slate-900">{u.full_name}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-6 py-3.5">
                      <Badge variant={u.profil === "directeur" ? "gold" : "neutral"}>
                        {PROFILS[u.profil] || u.profil}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">{u.agence_nom || "Toutes agences"}</td>
                    <td className="px-6 py-3.5">
                      {u.actif ? (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" /> Actif
                        </Badge>
                      ) : (
                        <Badge variant="danger">
                          <XCircle className="h-3 w-3" /> Désactivé
                        </Badge>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-500">
                      {u.last_sign_in_at ? formatDateFR(u.last_sign_in_at) : "Jamais connecté"}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => openEditModal(u)} disabled={busyId === u.id}>
                          <Edit3 className="h-3.5 w-3.5" />
                          Modifier
                        </Button>
                        <Button
                          size="sm"
                          variant={u.actif ? "outline" : "gold"}
                          onClick={() => toggleActif(u)}
                          disabled={busyId === u.id}
                          title={u.actif ? "Désactiver le compte" : "Activer le compte"}
                        >
                          <Power className="h-3.5 w-3.5" />
                          {u.actif ? "Désactiver" : "Activer"}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => supprimerUtilisateur(u)}
                          disabled={busyId === u.id}
                          title="Supprimer le compte"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Création */}
      <Modal open={openCreate} onClose={() => setOpenCreate(false)} title="Créer un compte utilisateur">
        <form onSubmit={creerUtilisateur} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Nom complet *</label>
            <input required value={createForm.full_name} onChange={(e) => setCreateForm({ ...createForm, full_name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Adresse e-mail *</label>
            <input type="email" required value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Mot de passe initial (6 car. min.) *</label>
            <input type="password" required minLength={6} value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Profil / Rôle</label>
            <select value={createForm.profil} onChange={(e) => setCreateForm({ ...createForm, profil: e.target.value as UserProfil })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {Object.entries(PROFILS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Agence</label>
            <select value={createForm.agence_id} onChange={(e) => setCreateForm({ ...createForm, agence_id: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="">Toutes agences</option>
              {agences.map((a) => <option key={a.id} value={a.id}>{a.nom}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Téléphone</label>
            <input value={createForm.telephone} onChange={(e) => setCreateForm({ ...createForm, telephone: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpenCreate(false)}>Annuler</Button>
            <Button type="submit" variant="gold" disabled={busyId === "create"}>Créer le compte</Button>
          </div>
        </form>
      </Modal>

      {/* Modal Modification */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Modifier ${editing?.full_name || ""}`}
        subtitle={editing?.email}
      >
        <form onSubmit={enregistrerModification} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Nom complet</label>
            <input required value={editForm.full_name} onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Profil / Rôle</label>
            <select value={editForm.profil} onChange={(e) => setEditForm({ ...editForm, profil: e.target.value as UserProfil })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {Object.entries(PROFILS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Agence</label>
            <select value={editForm.agence_id} onChange={(e) => setEditForm({ ...editForm, agence_id: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="">Toutes agences</option>
              {agences.map((a) => <option key={a.id} value={a.id}>{a.nom}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Téléphone</label>
            <input value={editForm.telephone} onChange={(e) => setEditForm({ ...editForm, telephone: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Nouveau mot de passe (optionnel)</label>
            <input type="password" minLength={6} placeholder="Laisser vide pour conserver" value={editForm.new_password} onChange={(e) => setEditForm({ ...editForm, new_password: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <label className="sm:col-span-2 flex items-center gap-2 text-xs font-medium text-slate-700">
            <input type="checkbox" checked={editForm.actif} onChange={(e) => setEditForm({ ...editForm, actif: e.target.checked })} />
            Compte actif (décocher pour suspendre l&apos;accès immédiatement)
          </label>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Annuler</Button>
            <Button type="submit" variant="gold" disabled={busyId === editing?.id}>Enregistrer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
