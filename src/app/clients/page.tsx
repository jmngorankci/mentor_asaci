"use client";

import React, { useState } from "react";
import { Car, Plus, Search, UserCheck, Users } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { CATEGORIES_VEHICULE, ENERGIES, TYPES_CLIENT, USAGES } from "@/lib/options";
import { formatFCFA } from "@/lib/format";
import { Badge, Button, Card, Modal, PageHeader } from "@/components/ui/primitives";

export default function ClientsPage() {
  const { clients, vehicules, apporteurs, addClient, addVehicule, addApporteur, user } = useStore();
  const [tab, setTab] = useState<"clients" | "vehicules" | "apporteurs">("clients");
  const [q, setQ] = useState("");
  const [openClient, setOpenClient] = useState(false);
  const [openVeh, setOpenVeh] = useState(false);
  const [openApp, setOpenApp] = useState(false);

  const [cForm, setCForm] = useState({
    nom_complet: "",
    type_client: "particulier" as "particulier" | "entreprise" | "taxi_transporteur",
    telephone: "+225 ",
    email: "",
    piece_type: "CNI",
    piece_numero: "",
    ville: "Abidjan",
    adresse: "",
  });

  const [vForm, setVForm] = useState({
    client_id: clients[0]?.id || "",
    immatriculation: "",
    marque: "",
    modele: "",
    categorie: "tourisme",
    usage: "prive",
    energie: "ESSENCE",
    ville_circulation: "ABIDJAN",
    puissance_fiscale: 9,
    places: 5,
    valeur_neuve: 15000000,
    annee: 2023,
    bonus_malus: 0,
    chassis: "",
  });

  const [aForm, setAForm] = useState({
    nom_complet: "",
    code: `APP-00${apporteurs.length + 1}`,
    telephone: "+225 ",
    email: "",
    taux_retrocession: 5,
  });

  const filteredClients = clients.filter((c) =>
    `${c.nom_complet} ${c.telephone} ${c.email || ""} ${c.piece_numero || ""}`.toLowerCase().includes(q.toLowerCase())
  );
  const filteredVehicules = vehicules.filter((v) =>
    `${v.immatriculation} ${v.marque} ${v.modele} ${v.client_nom || ""} ${v.chassis || ""}`.toLowerCase().includes(q.toLowerCase())
  );

  function saveClient(e: React.FormEvent) {
    e.preventDefault();
    if (!cForm.nom_complet.trim()) return;
    addClient({
      ...cForm,
      agence_nom: user.agence_nom || "Abidjan Plateau",
      asaci_subscriber_id: `sub_asaci_${Date.now().toString().slice(-5)}`,
    });
    toast.success("Client créé et synchronisé avec le référentiel souscripteur ASACI.");
    setOpenClient(false);
    setCForm({ nom_complet: "", type_client: "particulier", telephone: "+225 ", email: "", piece_type: "CNI", piece_numero: "", ville: "Abidjan", adresse: "" });
  }

  function saveVehicule(e: React.FormEvent) {
    e.preventDefault();
    const cl = clients.find((c) => c.id === vForm.client_id);
    if (!vForm.immatriculation.trim() || !cl) return;
    addVehicule({
      ...vForm,
      client_nom: cl.nom_complet,
      asaci_vehicle_id: `veh_asaci_${Date.now().toString().slice(-5)}`,
      actif: true,
    });
    toast.success(`Véhicule ${vForm.immatriculation} ajouté au dossier de ${cl.nom_complet}.`);
    setOpenVeh(false);
  }

  function saveApporteur(e: React.FormEvent) {
    e.preventDefault();
    if (!aForm.nom_complet.trim()) return;
    addApporteur({
      ...aForm,
      asaci_referrer_id: `ref_asaci_${Date.now().toString().slice(-5)}`,
      actif: true,
    });
    toast.success("Apporteur d'affaires enregistré.");
    setOpenApp(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients, Véhicules & Apporteurs"
        description="Référentiel complet des souscripteurs, assurés, flottes véhicules et apporteurs d'affaires Centurion."
        actions={
          <>
            <Button variant="outline" onClick={() => setOpenApp(true)}>
              <UserCheck className="h-4 w-4" />
              Apporteur
            </Button>
            <Button variant="outline" onClick={() => setOpenVeh(true)}>
              <Car className="h-4 w-4" />
              Véhicule
            </Button>
            <Button variant="gold" onClick={() => setOpenClient(true)}>
              <Plus className="h-4 w-4" />
              Nouveau client
            </Button>
          </>
        }
      />

      {/* Tabs & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
          {[
            { id: "clients", label: `Clients (${clients.length})`, icon: Users },
            { id: "vehicules", label: `Véhicules (${vehicules.length})`, icon: Car },
            { id: "apporteurs", label: `Apporteurs (${apporteurs.length})`, icon: UserCheck },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                tab === t.id ? "bg-[#0f172a] text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher nom, immat., châssis..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#c9a227]"
          />
        </div>
      </div>

      {/* Clients Table */}
      {tab === "clients" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Souscripteur</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Contact</th>
                  <th className="px-6 py-3">Pièce</th>
                  <th className="px-6 py-3">ID ASACI</th>
                  <th className="px-6 py-3">Agence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-semibold text-slate-900">{c.nom_complet}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant="neutral">{TYPES_CLIENT.find((t) => t.value === c.type_client)?.label}</Badge>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      <div>{c.telephone}</div>
                      <div className="text-xs text-slate-400">{c.email || "—"}</div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">
                      <span className="font-mono text-xs">{c.piece_type} {c.piece_numero || "—"}</span>
                    </td>
                    <td className="px-6 py-3.5">
                      {c.asaci_subscriber_id ? (
                        <Badge variant="gold">{c.asaci_subscriber_id}</Badge>
                      ) : (
                        <Badge variant="neutral">Local</Badge>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">{c.agence_nom || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Vehicles Table */}
      {tab === "vehicules" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Immatriculation</th>
                  <th className="px-6 py-3">Véhicule</th>
                  <th className="px-6 py-3">Propriétaire</th>
                  <th className="px-6 py-3">Caractéristiques</th>
                  <th className="px-6 py-3 text-right">Valeur neuve</th>
                  <th className="px-6 py-3">ASACI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredVehicules.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-mono font-bold text-slate-900">{v.immatriculation}</td>
                    <td className="px-6 py-3.5">
                      <div className="font-medium text-slate-900">{v.marque} {v.modele}</div>
                      <div className="font-mono text-[11px] text-slate-400">{v.chassis || "N° châssis non renseigné"}</div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">{v.client_nom}</td>
                    <td className="px-6 py-3.5 text-xs text-slate-600">
                      {v.puissance_fiscale} CV · {v.places} pl. · {v.energie || "ESSENCE"} · {v.annee}
                    </td>
                    <td className="num px-6 py-3.5 text-right font-medium text-slate-900">{formatFCFA(v.valeur_neuve)}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={v.asaci_vehicle_id ? "gold" : "neutral"}>{v.asaci_vehicle_id || "Local"}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Apporteurs Table */}
      {tab === "apporteurs" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3">Code</th>
                  <th className="px-6 py-3">Nom / Cabinet</th>
                  <th className="px-6 py-3">Contact</th>
                  <th className="px-6 py-3 text-right">Rétrocession</th>
                  <th className="px-6 py-3">ID Référent ASACI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {apporteurs.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-800">{a.code}</td>
                    <td className="px-6 py-3.5 font-semibold text-slate-900">{a.nom_complet}</td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {a.telephone} · <span className="text-xs text-slate-400">{a.email}</span>
                    </td>
                    <td className="num px-6 py-3.5 text-right font-semibold text-slate-900">{a.taux_retrocession}%</td>
                    <td className="px-6 py-3.5"><Badge variant="gold">{a.asaci_referrer_id || "Local"}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal Client */}
      <Modal open={openClient} onClose={() => setOpenClient(false)} title="Nouveau client / souscripteur">
        <form onSubmit={saveClient} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Nom complet / Raison sociale *</label>
            <input required value={cForm.nom_complet} onChange={(e) => setCForm({ ...cForm, nom_complet: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Type de client</label>
            <select value={cForm.type_client} onChange={(e) => setCForm({ ...cForm, type_client: e.target.value as typeof cForm.type_client })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {TYPES_CLIENT.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Téléphone *</label>
            <input required value={cForm.telephone} onChange={(e) => setCForm({ ...cForm, telephone: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">E-mail</label>
            <input type="email" value={cForm.email} onChange={(e) => setCForm({ ...cForm, email: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">N° Pièce (CNI / RCCM)</label>
            <input value={cForm.piece_numero} onChange={(e) => setCForm({ ...cForm, piece_numero: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpenClient(false)}>Annuler</Button>
            <Button type="submit" variant="gold">Enregistrer le client</Button>
          </div>
        </form>
      </Modal>

      {/* Modal Vehicule */}
      <Modal open={openVeh} onClose={() => setOpenVeh(false)} title="Nouveau véhicule (Référentiel ASACI)">
        <form onSubmit={saveVehicule} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Propriétaire / Souscripteur *</label>
            <select value={vForm.client_id} onChange={(e) => setVForm({ ...vForm, client_id: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {clients.map((c) => <option key={c.id} value={c.id}>{c.nom_complet}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Immatriculation *</label>
            <input required placeholder="AA-4821-CI" value={vForm.immatriculation} onChange={(e) => setVForm({ ...vForm, immatriculation: e.target.value.toUpperCase() })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">N° de châssis (VIN)</label>
            <input value={vForm.chassis} onChange={(e) => setVForm({ ...vForm, chassis: e.target.value.toUpperCase() })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Marque *</label>
            <input required value={vForm.marque} onChange={(e) => setVForm({ ...vForm, marque: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Modèle *</label>
            <input required value={vForm.modele} onChange={(e) => setVForm({ ...vForm, modele: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Catégorie</label>
            <select value={vForm.categorie} onChange={(e) => setVForm({ ...vForm, categorie: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {CATEGORIES_VEHICULE.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Usage</label>
            <select value={vForm.usage} onChange={(e) => setVForm({ ...vForm, usage: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {USAGES.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Énergie</label>
            <select value={vForm.energie} onChange={(e) => setVForm({ ...vForm, energie: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {ENERGIES.map((en) => <option key={en.value} value={en.value}>{en.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Puissance fiscale (CV)</label>
            <input type="number" min={1} max={50} value={vForm.puissance_fiscale} onChange={(e) => setVForm({ ...vForm, puissance_fiscale: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Valeur neuve (FCFA)</label>
            <input type="number" step={500000} value={vForm.valeur_neuve} onChange={(e) => setVForm({ ...vForm, valeur_neuve: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Année</label>
            <input type="number" min={1990} max={2027} value={vForm.annee} onChange={(e) => setVForm({ ...vForm, annee: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpenVeh(false)}>Annuler</Button>
            <Button type="submit" variant="gold">Enregistrer le véhicule</Button>
          </div>
        </form>
      </Modal>

      {/* Modal Apporteur */}
      <Modal open={openApp} onClose={() => setOpenApp(false)} title="Nouvel apporteur d'affaires">
        <form onSubmit={saveApporteur} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-600">Nom / Cabinet apporteur *</label>
            <input required value={aForm.nom_complet} onChange={(e) => setAForm({ ...aForm, nom_complet: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Code</label>
            <input value={aForm.code} onChange={(e) => setAForm({ ...aForm, code: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Taux rétrocession (%)</label>
            <input type="number" step={0.5} value={aForm.taux_retrocession} onChange={(e) => setAForm({ ...aForm, taux_retrocession: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">Téléphone</label>
            <input value={aForm.telephone} onChange={(e) => setAForm({ ...aForm, telephone: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-600">E-mail</label>
            <input type="email" value={aForm.email} onChange={(e) => setAForm({ ...aForm, email: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpenApp(false)}>Annuler</Button>
            <Button type="submit" variant="gold">Enregistrer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
