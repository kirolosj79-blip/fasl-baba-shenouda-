import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { MemberDetailActions } from "@/components/members/member-detail-actions";
import { Phone, MapPin, Heart, Sparkles, StickyNote, Tag, UserCircle2, Cake } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MemberDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const { data: member } = await supabase
    .from("members")
    .select("*, servant:profiles!members_created_by_fkey(full_name), updater:profiles!members_updated_by_fkey(full_name)")
    .eq("id", params.id)
    .single();

  if (!member) notFound();

  const { data: customFields } = await supabase
    .from("member_custom_fields")
    .select("*")
    .eq("member_id", params.id);

  const created = new Date(member.created_at).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });
  const updated = new Date(member.updated_at).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" });

  return (
    <div className="animate-fadeUp max-w-3xl">
      <PageHeader
        title={member.full_name}
        subtitle={member.study_year}
        action={<MemberDetailActions id={member.id} name={member.full_name} />}
      />

      <div className="surface-card p-6 space-y-6">
        <Row
          icon={Cake}
          label="تاريخ الميلاد"
          value={member.birth_date ? new Date(member.birth_date).toLocaleDateString("ar-EG", { dateStyle: "medium" }) : null}
        />
        <Row icon={Phone} label="رقم تليفون المخدوم" value={member.phone} />
        <Row icon={Phone} label="رقم تليفون الأب" value={member.father_phone} />
        <Row icon={Phone} label="رقم تليفون الأم" value={member.mother_phone} />
        <Row icon={MapPin} label="العنوان" value={member.address} />
        <Row icon={Heart} label="الهوايات" value={member.hobbies} />
        <Row icon={Sparkles} label="الحاجات المفضلة" value={member.favorites} />
        <Row icon={StickyNote} label="ملاحظات" value={member.notes} />

        {customFields && customFields.length > 0 && (
          <div>
            <p className="text-xs text-white/40 mb-2 flex items-center gap-1.5">
              <Tag size={14} /> تصنيفات إضافية
            </p>
            <div className="flex flex-wrap gap-2">
              {customFields.map((f) => (
                <span key={f.id} className="chip">
                  {f.label}: {f.value}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="surface-card p-5 mt-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-sm text-white/50">
        <span className="flex items-center gap-1.5">
          <UserCircle2 size={16} className="text-gold-300" />
          تم تسجيل البيانات بواسطة: <b className="text-bone font-medium">{member.servant?.full_name ?? "—"}</b>
        </span>
        <span>تاريخ الإضافة: {created}</span>
        {member.updated_by && (
          <span>
            آخر تعديل: {updated} بواسطة {member.updater?.full_name ?? "—"}
          </span>
        )}
      </div>

      <Link href="/members" className="inline-block mt-4 text-sm text-cyan-300 hover:text-cyan-200">
        ← رجوع لقائمة المخدومين
      </Link>
    </div>
  );
}

function Row({ icon: Icon, label, value }: { icon: any; label: string; value: string | null }) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0 rounded-lg bg-white/5 p-2 text-gold-300">
        <Icon size={16} />
      </div>
      <div>
        <p className="text-xs text-white/40">{label}</p>
        <p className="text-sm text-bone mt-0.5">{value || "—"}</p>
      </div>
    </div>
  );
}
