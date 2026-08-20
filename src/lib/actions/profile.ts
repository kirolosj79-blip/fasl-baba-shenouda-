"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/members";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function updateOwnProfile(input: {
  full_name: string;
  birth_date: string | null; // ISO date أو null لمسح التاريخ
}): Promise<ActionResult> {
  const fullName = input.full_name.trim();

  if (fullName.length < 3) {
    return { ok: false, error: "اكتب الاسم بالكامل." };
  }
  if (input.birth_date !== null) {
    if (!ISO_DATE_RE.test(input.birth_date)) {
      return { ok: false, error: "تاريخ الميلاد مش صحيح." };
    }
    const d = new Date(input.birth_date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (d.getTime() > today.getTime()) {
      return { ok: false, error: "متقدرش تدخل تاريخ في المستقبل." };
    }
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "لازم تسجل دخول الأول." };

  // RLS: صف الـprofile بتاع المستخدم نفسه قابل للتعديل من صاحبه (بدون تغيير الصلاحية)
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, birth_date: input.birth_date })
    .eq("id", user.id);

  if (error) return { ok: false, error: "حصل خطأ أثناء حفظ البيانات. جرب تاني." };

  revalidatePath("/account");
  revalidatePath("/", "layout");
  return { ok: true, data: null };
}
