import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { ServantsManager } from "@/components/servants/servants-manager";

export const dynamic = "force-dynamic";

export default async function ServantsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "owner") redirect("/");

  const { data: servants } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "servant")
    .order("created_at", { ascending: true });

  const { data: members } = await supabase.from("members").select("created_by");
  const counts = new Map<string, number>();
  (members ?? []).forEach((m) => counts.set(m.created_by, (counts.get(m.created_by) ?? 0) + 1));

  return (
    <div className="animate-fadeUp">
      <PageHeader title="إدارة الخدام" subtitle="إضافة وتعديل حسابات الخدام" />
      <ServantsManager
        servants={(servants ?? []).map((s) => ({ ...s, memberCount: counts.get(s.id) ?? 0 }))}
      />
    </div>
  );
}
