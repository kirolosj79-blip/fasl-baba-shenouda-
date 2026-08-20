"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/members";

export async function updateSettings(input: {
  class_name: string;
  service_name: string;
  description?: string;
  contact_phone?: string;
}): Promise<ActionResult> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "لازم تسجل دخول." };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "owner") return { ok: false, error: "الإعدادات دي لأمين الخدمة بس." };

  const { error } = await supabase
    .from("service_settings")
    .update({ ...input, updated_by: user.id })
    .eq("id", 1);

  if (error) return { ok: false, error: "حصل خطأ أثناء الحفظ." };

  revalidatePath("/settings");
  revalidatePath("/", "layout");
  return { ok: true, data: null };
}
