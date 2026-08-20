"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { updateOwnProfile } from "@/lib/actions/profile";
import { useToast } from "@/components/shared/toast";
import { BirthDateInput, type BirthDateValue } from "@/components/shared/birth-date-input";
import type { Profile } from "@/types/database";

export function PersonalInfoForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { show } = useToast();
  const [fullName, setFullName] = useState(profile.full_name);
  const [birthDate, setBirthDate] = useState<BirthDateValue>({ iso: profile.birth_date, error: null });
  const [nameError, setNameError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNameError(null);

    if (fullName.trim().length < 3) {
      setNameError("اكتب الاسم بالكامل.");
      return;
    }
    if (birthDate.error) {
      // الخطأ ظاهر بالفعل جوه حقل التاريخ
      return;
    }

    setLoading(true);
    const result = await updateOwnProfile({ full_name: fullName.trim(), birth_date: birthDate.iso });
    setLoading(false);

    if (!result.ok) {
      show(result.error, "error");
      return;
    }
    show("اتحفظت بياناتك الشخصية.");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-bone/80">الاسم</label>
        <input className="input-base" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="off" />
        {nameError && <p className="mt-1 text-xs text-red-300">{nameError}</p>}
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-bone/80">تاريخ الميلاد</label>
        <BirthDateInput defaultValue={profile.birth_date} onChange={setBirthDate} />
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={loading || Boolean(birthDate.error)} className="btn-gold">
          {loading ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          حفظ
        </button>
      </div>
    </form>
  );
}
