"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { memberSchema, type MemberSchema } from "@/lib/validations";
import { logAudit } from "@/lib/actions/audit";

export type ActionResult<T = null> =
  | { ok: true; data: T }
  | { ok: false; error: string };

async function requireUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("UNAUTHENTICATED");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.is_active) throw new Error("INACTIVE_ACCOUNT");

  return { supabase, user, profile };
}

export async function createMember(input: MemberSchema): Promise<ActionResult<{ id: string }>> {
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "البيانات مش صحيحة." };
  }

  try {
    const { supabase, user, profile } = await requireUser();
    const { custom_fields, ...memberData } = parsed.data;

    const { data, error } = await supabase
      .from("members")
      .insert({ ...memberData, created_by: user.id })
      .select("id")
      .single();

    if (error) return { ok: false, error: "حصل خطأ أثناء الحفظ. جرب تاني." };

    if (custom_fields && custom_fields.length > 0) {
      const rows = custom_fields.map((f) => ({
        member_id: data.id,
        label: f.label,
        value: f.value,
        created_by: user.id,
      }));
      await supabase.from("member_custom_fields").insert(rows);
    }

    await logAudit(supabase, user.id, profile.full_name, "create_member", `${profile.full_name} أضاف مخدوم جديد باسم ${memberData.full_name}`);

    revalidatePath("/members");
    revalidatePath("/");
    return { ok: true, data: { id: data.id } };
  } catch (e: any) {
    return { ok: false, error: e.message === "INACTIVE_ACCOUNT" ? "الحساب متعطل." : "لازم تسجل دخول الأول." };
  }
}

export async function updateMember(id: string, input: MemberSchema, assignedTo?: string): Promise<ActionResult> {
  const parsed = memberSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "البيانات مش صحيحة." };
  }

  try {
    const { supabase, user, profile } = await requireUser();
    const { custom_fields, ...memberData } = parsed.data;

    // نقل المخدوم لخادم تاني: مسموح بس لأمين الخدمة، والـ RLS بيتحقق من الصلاحية
    // دي تاني على مستوى الـDatabase حتى لو حد حاول يبعتها من غير أمين خدمة.
    const updatePayload: Record<string, unknown> = { ...memberData, updated_by: user.id };
    let transferredToName: string | null = null;
    if (profile.role === "owner" && assignedTo) {
      const { data: existing } = await supabase.from("members").select("created_by").eq("id", id).single();
      if (existing && existing.created_by !== assignedTo) {
        const { data: newServant } = await supabase.from("profiles").select("full_name").eq("id", assignedTo).single();
        transferredToName = newServant?.full_name ?? null;
      }
      updatePayload.created_by = assignedTo;
    }

    const { error } = await supabase
      .from("members")
      .update(updatePayload)
      .eq("id", id);

    if (error) return { ok: false, error: "ماقدرش يعدّل البيانات. ممكن تكون مش بتاعتك." };

    if (transferredToName) {
      await logAudit(supabase, user.id, profile.full_name, "transfer_member", `${profile.full_name} نقل مخدوم (${memberData.full_name}) للخادم ${transferredToName}`);
    }

    // استبدال الـcustom fields بالكامل بأسهل شكل
    await supabase.from("member_custom_fields").delete().eq("member_id", id);
    if (custom_fields && custom_fields.length > 0) {
      const rows = custom_fields.map((f) => ({
        member_id: id,
        label: f.label,
        value: f.value,
        created_by: user.id,
      }));
      await supabase.from("member_custom_fields").insert(rows);
    }

    await logAudit(supabase, user.id, profile.full_name, "update_member", `${profile.full_name} عدّل بيانات ${memberData.full_name}`);

    revalidatePath("/members");
    revalidatePath(`/members/${id}`);
    return { ok: true, data: null };
  } catch (e: any) {
    return { ok: false, error: "لازم تسجل دخول الأول." };
  }
}

export async function deleteMember(id: string, name: string): Promise<ActionResult> {
  try {
    const { supabase, user, profile } = await requireUser();

    const { error } = await supabase.from("members").delete().eq("id", id);
    if (error) return { ok: false, error: "ماقدرش يحذف. ممكن السجل ده مش بتاعك." };

    await logAudit(supabase, user.id, profile.full_name, "delete_member", `${profile.full_name} حذف بيانات ${name}`);

    revalidatePath("/members");
    revalidatePath("/");
    return { ok: true, data: null };
  } catch {
    return { ok: false, error: "لازم تسجل دخول الأول." };
  }
}
