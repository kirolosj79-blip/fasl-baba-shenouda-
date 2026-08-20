import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { ScrollText, UserPlus, Pencil, Trash2, ShieldCheck, LogIn, ArrowLeftRight } from "lucide-react";

export const dynamic = "force-dynamic";

const ICONS: Record<string, any> = {
  login: LogIn,
  create_member: UserPlus,
  update_member: Pencil,
  delete_member: Trash2,
  transfer_member: ArrowLeftRight,
  create_servant: ShieldCheck,
  update_servant: ShieldCheck,
};

export default async function AuditLogPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "owner") redirect("/");

  const { data: logs } = await supabase
    .from("audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="animate-fadeUp max-w-3xl">
      <PageHeader title="سجل العمليات" subtitle="آخر 200 عملية على النظام" />

      {!logs || logs.length === 0 ? (
        <p className="surface-card p-8 text-center text-white/50 text-sm">لسه مفيش عمليات مسجّلة.</p>
      ) : (
        <div className="surface-card divide-y divide-white/5">
          {logs.map((log) => {
            const Icon = ICONS[log.action] ?? ScrollText;
            return (
              <div key={log.id} className="flex items-start gap-3 p-4">
                <div className="mt-0.5 shrink-0 rounded-lg bg-gold-400/10 p-2 text-gold-300">
                  <Icon size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-bone">{log.details}</p>
                  <p className="text-xs text-white/40 mt-1">
                    {new Date(log.created_at).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
