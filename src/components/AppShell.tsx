"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  Car,
  Coins,
  FileDiff,
  FileText,
  Landmark,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { cn, initiales } from "@/lib/format";
import { PROFILS } from "@/lib/options";
import type { UserProfil } from "@/lib/types";
import { Badge } from "./ui/primitives";

const NAV_GROUPS = [
  {
    label: "Pilotage",
    items: [
      { href: "/", label: "Tableau de bord", icon: LayoutDashboard },
      { href: "/reporting", label: "Reporting & analyses", icon: BarChart3 },
    ],
  },
  {
    label: "Portefeuille",
    items: [
      { href: "/clients", label: "Clients & véhicules", icon: Users },
      { href: "/devis", label: "Devis & tarification", icon: FileText },
      { href: "/polices", label: "Polices actives", icon: Car },
    ],
  },
  {
    label: "ASACI Centurion v1.0",
    items: [
      { href: "/asaci", label: "Souscription ASACI", icon: Landmark },
      { href: "/avenants", label: "Avenants ASACI", icon: FileDiff },
      { href: "/commissions", label: "Commissions & compagnies", icon: Coins },
    ],
  },
  {
    label: "Production & Caisse",
    items: [
      { href: "/attestations", label: "Attestations digitales", icon: ShieldCheck },
      { href: "/echeances", label: "Échéances & relances", icon: CalendarClock },
      { href: "/encaissements", label: "Encaissements", icon: Wallet },
    ],
  },
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#c9a227]/15 font-heading text-sm font-bold text-[#e2be4b] ring-1 ring-[#c9a227]/45">
        MC
      </div>
      <div className="leading-tight">
        <p className="font-heading text-[15px] font-bold tracking-tight text-white">MENTOR COURTAGE</p>
        <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#e2be4b]/80">
          Web V3.0 · Centurion
        </p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, isAuthenticated, switchDemoProfil, signOut, dbStatus, parametres } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  const isClient = user.profil === "client";
  const isAdmin = user.profil === "directeur";

  const NavContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
      <Link
        href="/espace-client"
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
          pathname === "/espace-client"
            ? "bg-[#c9a227]/15 text-[#f3d46b] ring-1 ring-[#c9a227]/30"
            : "text-slate-300/80 hover:bg-slate-800/80 hover:text-white"
        )}
      >
        <UserRound className="h-4 w-4" />
        Espace client
      </Link>

      {!isClient &&
        NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400/70">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                      active
                        ? "bg-slate-800 font-medium text-white ring-1 ring-[#c9a227]/30"
                        : "text-slate-300/80 hover:bg-slate-800/60 hover:text-white"
                    )}
                  >
                    <item.icon className={cn("h-4 w-4", active ? "text-[#e2be4b]" : "text-slate-400")} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

      {isAdmin && (
        <div>
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400/70">
            Administration
          </p>
          <Link
            href="/parametres"
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
              pathname.startsWith("/parametres")
                ? "bg-slate-800 font-medium text-white ring-1 ring-[#c9a227]/30"
                : "text-slate-300/80 hover:bg-slate-800/60 hover:text-white"
            )}
          >
            <Settings className={cn("h-4 w-4", pathname.startsWith("/parametres") ? "text-[#e2be4b]" : "text-slate-400")} />
            Paramètres & Audit
          </Link>
        </div>
      )}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[268px] flex-col bg-[#0f172a] lg:flex">
        <div className="border-b border-slate-800/90 px-5 py-5">
          <Brand />
        </div>
        <NavContent />
        <div className="border-t border-slate-800 px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c9a227]/20 text-xs font-bold text-[#e2be4b]">
              {initiales(user.full_name)}
            </div>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-medium text-white">{user.full_name}</p>
              <p className="truncate text-[11px] text-slate-400">
                {PROFILS[user.profil]} {user.agence_nom ? `· ${user.agence_nom}` : ""}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <div className="fixed inset-y-0 left-0 flex w-[275px] flex-col bg-[#0f172a] shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-5">
              <Brand />
              <button onClick={() => setMobileOpen(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={parametres.asaci_mode === "simulator" ? "gold" : "success"}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                ASACI : {parametres.asaci_mode === "simulator" ? "Simulateur Centurion" : parametres.asaci_mode.toUpperCase()}
              </Badge>
              <Badge variant={dbStatus === "supabase_live" ? "success" : dbStatus === "migrations_required" ? "warning" : "neutral"}>
                Base :{" "}
                {dbStatus === "supabase_live"
                  ? "Supabase Live"
                  : dbStatus === "migrations_required"
                  ? "Supabase (SQL à exécuter)"
                  : "Démo Locale"}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-500 sm:inline">Profil :</span>
            <select
              value={user.profil}
              onChange={(e) => switchDemoProfil(e.target.value as UserProfil)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-[#c9a227]"
            >
              {Object.entries(PROFILS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => signOut()}
                title="Déconnexion Supabase"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Quitter</span>
              </button>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f172a] px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
              >
                <LogIn className="h-3.5 w-3.5 text-[#e2be4b]" />
                <span>Connexion</span>
              </Link>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1260px] px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
