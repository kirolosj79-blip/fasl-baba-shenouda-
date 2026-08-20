import { PageHeader } from "@/components/shared/page-header";
import { MemberForm } from "@/components/members/member-form";

export default function NewMemberPage() {
  return (
    <div className="animate-fadeUp max-w-3xl">
      <PageHeader title="إضافة مخدوم جديد" subtitle="املأ البيانات وابعت — تقدر تسيب أي حقل مش أساسي فاضي" />
      <MemberForm />
    </div>
  );
}
