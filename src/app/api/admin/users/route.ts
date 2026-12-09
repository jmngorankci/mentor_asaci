import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 400 });
  }

  try {
    const [authRes, profilesRes, agencesRes] = await Promise.all([
      supabase.auth.admin.listUsers({ page: 1, perPage: 200 }),
      supabase.from("profiles").select("*"),
      supabase.from("agences").select("id, nom"),
    ]);

    if (authRes.error) {
      return NextResponse.json({ ok: false, error: authRes.error.message }, { status: 400 });
    }

    const profileMap = new Map<string, Record<string, unknown>>();
    for (const p of profilesRes.data || []) {
      profileMap.set(p.id, p);
    }
    const agenceMap = new Map<string, string>();
    for (const a of agencesRes.data || []) {
      agenceMap.set(a.id, a.nom);
    }

    const users = (authRes.data.users || []).map((u) => {
      const p = profileMap.get(u.id);
      const banned = Boolean(u.banned_until && new Date(u.banned_until).getTime() > Date.now());
      const agenceId = (p?.agence_id as string | null) || null;
      return {
        id: u.id,
        email: u.email || "",
        full_name: (p?.full_name as string) || (u.user_metadata?.full_name as string) || u.email?.split("@")[0] || "Utilisateur",
        profil: (p?.profil as string) || (u.user_metadata?.profil as string) || "courtier",
        telephone: (p?.telephone as string) || "",
        agence_id: agenceId,
        agence_nom: agenceId ? agenceMap.get(agenceId) || "" : "",
        actif: p ? Boolean(p.actif) && !banned : !banned,
        email_confirmed: Boolean(u.email_confirmed_at),
        last_sign_in_at: u.last_sign_in_at || null,
        created_at: u.created_at,
      };
    });

    return NextResponse.json({ ok: true, users });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur chargement utilisateurs" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 400 });
  }

  try {
    const { email, password, full_name, profil, agence_id, telephone } = (await req.json()) as {
      email: string;
      password: string;
      full_name: string;
      profil: string;
      agence_id?: string | null;
      telephone?: string;
    };

    if (!email || !password || password.length < 6) {
      return NextResponse.json(
        { ok: false, error: "E-mail et mot de passe (6 caractères min.) requis." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name, profil: profil || "courtier" },
    });

    if (error || !data.user) {
      return NextResponse.json({ ok: false, error: error?.message || "Création impossible" }, { status: 400 });
    }

    await supabase.from("profiles").upsert({
      id: data.user.id,
      email,
      full_name: full_name || email.split("@")[0],
      profil: profil || "courtier",
      agence_id: agence_id || null,
      telephone: telephone || null,
      actif: true,
    });

    return NextResponse.json({ ok: true, id: data.user.id });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur création" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 400 });
  }

  try {
    const body = (await req.json()) as {
      id: string;
      full_name?: string;
      profil?: string;
      agence_id?: string | null;
      telephone?: string;
      actif?: boolean;
      new_password?: string;
      confirm_email?: boolean;
    };

    if (!body.id) {
      return NextResponse.json({ ok: false, error: "ID utilisateur requis." }, { status: 400 });
    }

    const authUpdate: Record<string, unknown> = {};
    if (body.full_name !== undefined || body.profil !== undefined) {
      authUpdate.user_metadata = {
        ...(body.full_name !== undefined ? { full_name: body.full_name } : {}),
        ...(body.profil !== undefined ? { profil: body.profil } : {}),
      };
    }
    if (body.actif !== undefined) {
      authUpdate.ban_duration = body.actif ? "none" : "876000h";
    }
    if (body.new_password && body.new_password.length >= 6) {
      authUpdate.password = body.new_password;
    }
    if (body.confirm_email) {
      authUpdate.email_confirm = true;
    }

    if (Object.keys(authUpdate).length > 0) {
      const { error: authErr } = await supabase.auth.admin.updateUserById(body.id, authUpdate);
      if (authErr) {
        return NextResponse.json({ ok: false, error: authErr.message }, { status: 400 });
      }
    }

    const profilePatch: Record<string, unknown> = {};
    if (body.full_name !== undefined) profilePatch.full_name = body.full_name;
    if (body.profil !== undefined) profilePatch.profil = body.profil;
    if (body.agence_id !== undefined) profilePatch.agence_id = body.agence_id || null;
    if (body.telephone !== undefined) profilePatch.telephone = body.telephone;
    if (body.actif !== undefined) profilePatch.actif = body.actif;

    if (Object.keys(profilePatch).length > 0) {
      const { error: profErr } = await supabase.from("profiles").update(profilePatch).eq("id", body.id);
      if (profErr) {
        return NextResponse.json({ ok: false, error: profErr.message }, { status: 400 });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur mise à jour" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 400 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ ok: false, error: "ID requis." }, { status: 400 });
    }

    const { error } = await supabase.auth.admin.deleteUser(id);
    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur suppression" },
      { status: 500 }
    );
  }
}
