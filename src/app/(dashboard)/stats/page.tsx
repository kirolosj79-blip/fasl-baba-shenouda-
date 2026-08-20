import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { StatsCharts } from "@/components/stats/stats-charts";

export const dynamic = "force-dynamic";

export default async function StatsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!profile || profile.role !== "owner") redirect("/");

  const [{ data: members }, { data: servants }] = await Promise.all([
    supabase.from("members").select("study_year, created_by"),
    supabase.from("profiles").select("id, full_name").eq("role", "servant"),
  ]);

  const yearCounts = [
    { name: "خامسة ابتدائي", value: (members ?? []).filter((m) => m.study_year === "خامسة ابتدائي").length },
    { name: "سادسة ابتدائي", value: (members ?? []).filter((m) => m.study_year === "سادسة ابتدائي").length },
  ];

  const servantCounts = (servants ?? []).map((s) => ({
    name: s.full_name,
    value: (members ?? []).filter((m) => m.created_by === s.id).length,
  }));

  return (
    <div className="animate-fadeUp">
      <PageHeader title="التقارير والإحصائيات" subtitle={`إجمالي المخدومين: ${members?.length ?? 0}`} />
      <StatsCharts yearCounts={yearCounts} servantCounts={servantCounts} />
    </div>
  );
}
