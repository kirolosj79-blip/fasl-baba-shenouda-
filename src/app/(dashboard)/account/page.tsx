import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { AccountPasswordForm } from "@/components/account/account-password-form";
import { PersonalInfoForm } from "@/components/account/personal-info-form";
import { UserCircle2 } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!profile) redirect("/login");

  return (
    <div className="animate-fadeUp max-w-lg">
      <PageHeader title="حسابي" />

      <div className="surface-card p-6 flex items-center gap-4 mb-4">
        <div className="rounded-full bg-gold-400/10 p-3.5 text-gold-300">
          <UserCircle2 size={28} />
        </div>
        <div>
          <p className="font-semibold text-bone">{profile.full_name}</p>
          <p className="text-sm text-white/40">@{profile.username}</p>
          <p className="text-xs text-cyan-300 mt-1">{profile.role === "owner" ? "أمين الخدمة" : "خادم"}</p>
        </div>
      </div>

      <div className="surface-card p-6 mb-4">
        <h3 className="font-display font-bold text-bone mb-4">البيانات الشخصية</h3>
        <PersonalInfoForm profile={profile} />
      </div>

      <div className="surface-card p-6">
        <h3 className="font-display font-bold text-bone mb-4">تغيير كلمة السر</h3>
        <AccountPasswordForm />
      </div>
    </div>
  );
}

