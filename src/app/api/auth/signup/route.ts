import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const supabase = createAdminClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "Supabase non configuré." }, { status: 400 });
  }

  try {
    const { email, password, full_name, profil } = (await req.json()) as {
      email: string;
      password: string;
      full_name?: string;
      profil?: string;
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
      user_metadata: {
        full_name: full_name || email.split("@")[0],
        profil: profil || "directeur",
      },
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, user: { id: data.user.id, email: data.user.email } });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Erreur création compte" },
      { status: 500 }
    );
  }
}
