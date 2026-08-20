import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { SettingsForm } from "@/components/settings/settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "owner") redirect("/");

  const { data: settings } = await supabase.from("service_settings").select("*").eq("id", 1).single();

  return (
    <div className="animate-fadeUp max-w-2xl">
      <PageHeader title="الإعدادات" subtitle="بيانات الخدمة الأساسية" />
      <SettingsForm settings={settings} />
    </div>
  );
}
