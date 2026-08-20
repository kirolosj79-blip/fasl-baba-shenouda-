"use server";

import { revalidatePath } from "next/cache";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { servantSchema } from "@/lib/validations";
import { logAudit } from "@/lib/actions/audit";
import type { ActionResult } from "@/lib/actions/members";

const EMAIL_DOMAIN = "faslbabashenouda.local";

async function requireOwner() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!profile || profile.role !== "owner") throw new Error("FORBIDDEN");

  return { supabase, user, profile };
}

export async function createServant(input: {
  full_name: string;
  username: string;
  password: string;
  birth_date?: string | null;
}): Promise<ActionResult<{ id: string }>> {
  const parsed = servantSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "البيانات مش صحيحة." };
  }
  if (!input.password || input.password.length < 6) {
    return { ok: false, error: "كلمة السر لازم تكون 6 حروف على الأقل." };
  }
  if (input.birth_date) {
    const d = new Date(input.birth_date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (d.getTime() > today.getTime()) {
      return { ok: false, error: "متقدرش تدخل تاريخ في المستقبل." };
    }
  }

  try {
    const { profile } = await requireOwner();
    const admin = createAdminClient();

    const { data, error } = await admin.auth.admin.createUser({
      email: `${input.username.trim().toLowerCase()}@${EMAIL_DOMAIN}`,
      password: input.password,
      email_confirm: true,
      user_metadata: {
        username: input.username.trim().toLowerCase(),
        full_name: input.full_name.trim(),
        role: "servant",
      },
    });

    if (error || !data.user) {
      return { ok: false, error: "اسم المستخدم ده مستخدم قبل كده." };
    }

    const supabase = createClient();

    if (input.birth_date) {
      await supabase.from("profiles").update({ birth_date: input.birth_date }).eq("id", data.user.id);
    }
    await logAudit(supabase, profile.id, profile.full_name, "create_servant", `${profile.full_name} أضاف خادم جديد باسم ${input.full_name}`);

    revalidatePath("/servants");
    return { ok: true, data: { id: data.user.id } };
  } catch {
    return { ok: false, error: "لازم تكون Owner عشان تضيف خادم." };
  }
}

export async function updateServant(
  id: string,
  input: { full_name?: string; password?: string; is_active?: boolean }
): Promise<ActionResult> {
  try {
    const { supabase, profile } = await requireOwner();
    const admin = createAdminClient();

    if (input.password) {
      if (input.password.length < 6) return { ok: false, error: "كلمة السر لازم تكون 6 حروف على الأقل." };
      const { error } = await admin.auth.admin.updateUserById(id, { password: input.password });
      if (error) return { ok: false, error: "ماقدرش يغيّر كلمة السر." };
    }

    if (input.full_name || typeof input.is_active === "boolean") {
      const update: Record<string, unknown> = {};
      if (input.full_name) update.full_name = input.full_name;
      if (typeof input.is_active === "boolean") update.is_active = input.is_active;

      const { error } = await supabase.from("profiles").update(update).eq("id", id);
      if (error) return { ok: false, error: "ماقدرش يحدّث بيانات الخادم." };
    }

    await logAudit(
      supabase,
      profile.id,
      profile.full_name,
      "update_servant",
      `${profile.full_name} عدّل حساب خادم${typeof input.is_active === "boolean" ? (input.is_active ? " (تفعيل)" : " (تعطيل)") : ""}`
    );

    revalidatePath("/servants");
    return { ok: true, data: null };
  } catch {
    return { ok: false, error: "لازم تكون Owner عشان تعدّل بيانات خادم." };
  }
}
