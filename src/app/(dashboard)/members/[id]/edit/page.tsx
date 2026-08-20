import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { MemberForm } from "@/components/members/member-form";

export const dynamic = "force-dynamic";

export default async function EditMemberPage({ params }: { params: { id: string } }) {
  const supabase = createClient();

  const { data: member } = await supabase.from("members").select("*").eq("id", params.id).single();
  if (!member) notFound();

  const { data: customFields } = await supabase
    .from("member_custom_fields")
    .select("*")
    .eq("member_id", params.id);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from("profiles").select("role").eq("id", user.id).single()
    : { data: null };

  const isOwner = profile?.role === "owner";
  const servants = isOwner
    ? (await supabase.from("profiles").select("id, full_name").eq("role", "servant").eq("is_active", true)).data ?? []
    : [];

  return (
    <div className="animate-fadeUp max-w-3xl">
      <PageHeader title={`تعديل بيانات ${member.full_name}`} />
      <MemberForm member={{ ...member, custom_fields: customFields ?? [] }} isOwner={isOwner} servants={servants} />
    </div>
  );
}

