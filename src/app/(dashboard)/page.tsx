import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Users, GraduationCap, Clock, UserPlus, BadgeCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!profile) return null;

  if (profile.role === "owner") return <OwnerHome />;
  return <ServantHome servantId={user.id} servantName={profile.full_name} />;
}

async function ServantHome({ servantId, servantName }: { servantId: string; servantName: string }) {
  const supabase = createClient();

  const [{ count: total }, { count: fifth }, { count: sixth }, { data: recent }] = await Promise.all([
    supabase.from("members").select("*", { count: "exact", head: true }).eq("created_by", servantId),
    supabase
      .from("members")
      .select("*", { count: "exact", head: true })
      .eq("created_by", servantId)
      .eq("study_year", "خامسة ابتدائي"),
    supabase
      .from("members")
      .select("*", { count: "exact", head: true })
      .eq("created_by", servantId)
      .eq("study_year", "سادسة ابتدائي"),
    supabase
      .from("members")
      .select("id, full_name, study_year, created_at")
      .eq("created_by", servantId)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  return (
    <div className="animate-fadeUp">
      <PageHeader
        title={`أهلاً يا ${servantName} 👋`}
        subtitle="متابعة سريعة لمخدومينك"
        action={
          <Link href="/members/new" className="btn-gold">
            <UserPlus size={17} />
            إضافة مخدوم
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="إجمالي مخدومينك" value={total ?? 0} icon={Users} href="/members" />
        <StatCard label="خامسة ابتدائي" value={fifth ?? 0} icon={GraduationCap} accent="cyan" />
        <StatCard label="سادسة ابتدائي" value={sixth ?? 0} icon={GraduationCap} accent="cyan" />
      </div>

      <div className="surface-card p-5">
        <h2 className="font-display font-bold text-bone mb-4 flex items-center gap-2">
          <Clock size={18} className="text-gold-300" />
          آخر المخدومين اللي ضفتهم
        </h2>

        {!recent || recent.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="divide-y divide-white/5">
            {recent.map((m) => (
              <li key={m.id}>
                <Link href={`/members/${m.id}`} className="flex items-center justify-between py-3 group">
                  <div>
                    <p className="text-sm font-medium text-bone group-hover:text-gold-300 transition">{m.full_name}</p>
                    <p className="text-xs text-white/40 mt-0.5">{m.study_year}</p>
                  </div>
                  <span className="text-xs text-white/30">
                    {formatDistanceToNow(new Date(m.created_at), { addSuffix: true, locale: ar })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

async function OwnerHome() {
  const supabase = createClient();

  const [{ count: total }, { count: fifth }, { count: sixth }, { data: servants }, { data: members }] =
    await Promise.all([
      supabase.from("members").select("*", { count: "exact", head: true }),
      supabase.from("members").select("*", { count: "exact", head: true }).eq("study_year", "خامسة ابتدائي"),
      supabase.from("members").select("*", { count: "exact", head: true }).eq("study_year", "سادسة ابتدائي"),
      supabase.from("profiles").select("id, full_name, is_active").eq("role", "servant"),
      supabase.from("members").select("created_by"),
    ]);

  const countsByServant = new Map<string, number>();
  (members ?? []).forEach((m) => {
    countsByServant.set(m.created_by, (countsByServant.get(m.created_by) ?? 0) + 1);
  });

  return (
    <div className="animate-fadeUp">
      <PageHeader
        title="أهلاً يا أمين الخدمة 👋"
        subtitle="نظرة عامة على كل بيانات الخدمة"
        action={
          <Link href="/members/new" className="btn-gold">
            <UserPlus size={17} />
            إضافة مخدوم
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard label="إجمالي المخدومين" value={total ?? 0} icon={Users} href="/members" />
        <StatCard label="خامسة ابتدائي" value={fifth ?? 0} icon={GraduationCap} accent="cyan" />
        <StatCard label="سادسة ابتدائي" value={sixth ?? 0} icon={GraduationCap} accent="cyan" />
      </div>

      <div className="surface-card p-5">
        <h2 className="font-display font-bold text-bone mb-4 flex items-center gap-2">
          <BadgeCheck size={18} className="text-gold-300" />
          المخدومين حسب الخادم
        </h2>

        {!servants || servants.length === 0 ? (
          <p className="text-sm text-white/50">لسه مفيش خدام مضافين.</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {servants.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/members?servant=${s.id}`}
                  className="flex items-center justify-between py-3 group"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-bone group-hover:text-gold-300 transition">
                      {s.full_name}
                    </span>
                    {!s.is_active && <span className="chip !border-red-400/30 !text-red-300">متعطل</span>}
                  </div>
                  <span className="chip">{countsByServant.get(s.id) ?? 0} مخدوم</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
