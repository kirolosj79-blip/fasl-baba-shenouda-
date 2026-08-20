import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { MembersFilters } from "@/components/members/members-filters";
import { MemberRow } from "@/components/members/member-row";
import { ExportButton } from "@/components/members/export-button";
import { UserPlus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MembersPage({
  searchParams,
}: {
  searchParams: { q?: string; year?: string; servant?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!profile) return null;

  let query = supabase
    .from("members")
    .select("*, servant:profiles!members_created_by_fkey(id, full_name)")
    .order("created_at", { ascending: false });

  if (profile.role === "owner" && searchParams.servant) {
    query = query.eq("created_by", searchParams.servant);
  }
  if (searchParams.year) {
    query = query.eq("study_year", searchParams.year);
  }
  if (searchParams.q) {
    const q = searchParams.q.trim();
    query = query.or(
      `full_name.ilike.%${q}%,phone.ilike.%${q}%,father_phone.ilike.%${q}%,mother_phone.ilike.%${q}%`
    );
  }

  const { data: members } = await query;

  const servantsList =
    profile.role === "owner"
      ? (await supabase.from("profiles").select("id, full_name").eq("role", "servant")).data ?? []
      : [];

  return (
    <div className="animate-fadeUp">
      <PageHeader
        title={profile.role === "owner" ? "كل المخدومين" : "المخدومين بتوعك"}
        subtitle={`${members?.length ?? 0} مخدوم`}
        action={
          <div className="flex gap-2">
            {profile.role === "owner" && <ExportButton members={members ?? []} />}
            <Link href="/members/new" className="btn-gold">
              <UserPlus size={17} />
              إضافة مخدوم
            </Link>
          </div>
        }
      />

      <MembersFilters isOwner={profile.role === "owner"} servants={servantsList} />

      {!members || members.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="مفيش مخدومين مطابقين لبحثك." />
        </div>
      ) : (
        <div className="mt-6 space-y-3 lg:space-y-0">
          {/* Desktop table */}
          <div className="hidden lg:block surface-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-right text-white/40 text-xs">
                  <th className="px-4 py-3 font-medium">الاسم</th>
                  <th className="px-4 py-3 font-medium">السنة</th>
                  <th className="px-4 py-3 font-medium">رقم الهاتف</th>
                  <th className="px-4 py-3 font-medium">الأب</th>
                  <th className="px-4 py-3 font-medium">الأم</th>
                  {profile.role === "owner" && <th className="px-4 py-3 font-medium">الخادم</th>}
                  <th className="px-4 py-3 font-medium">تاريخ الإضافة</th>
                  <th className="px-4 py-3 font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m: any) => (
                  <MemberRow key={m.id} member={m} showServant={profile.role === "owner"} canDelete view="row" />
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="lg:hidden grid grid-cols-1 gap-3">
            {members.map((m: any) => (
              <MemberRow key={m.id} member={m} showServant={profile.role === "owner"} canDelete view="card" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
