"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2, Save } from "lucide-react";
import { createMember, updateMember } from "@/lib/actions/members";
import { useToast } from "@/components/shared/toast";
import { BirthDateInput, type BirthDateValue } from "@/components/shared/birth-date-input";
import type { Member, StudyYear } from "@/types/database";

type CustomField = { label: string; value: string };

export function MemberForm({
  member,
  isOwner,
  servants,
}: {
  member?: Member;
  isOwner?: boolean;
  servants?: { id: string; full_name: string }[];
}) {
  const router = useRouter();
  const { show } = useToast();
  const isEdit = Boolean(member);

  const [fullName, setFullName] = useState(member?.full_name ?? "");
  const [studyYear, setStudyYear] = useState<StudyYear | "">(member?.study_year ?? "");
  const [birthDate, setBirthDate] = useState<BirthDateValue>({ iso: member?.birth_date ?? null, error: null });
  const [assignedTo, setAssignedTo] = useState(member?.created_by ?? "");
  const [phone, setPhone] = useState(member?.phone ?? "");
  const [fatherPhone, setFatherPhone] = useState(member?.father_phone ?? "");
  const [motherPhone, setMotherPhone] = useState(member?.mother_phone ?? "");
  const [address, setAddress] = useState(member?.address ?? "");
  const [hobbies, setHobbies] = useState(member?.hobbies ?? "");
  const [favorites, setFavorites] = useState(member?.favorites ?? "");
  const [notes, setNotes] = useState(member?.notes ?? "");
  const [customFields, setCustomFields] = useState<CustomField[]>(
    member?.custom_fields?.map((f) => ({ label: f.label, value: f.value })) ?? []
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function addCustomField() {
    setCustomFields((f) => [...f, { label: "", value: "" }]);
  }
  function updateCustomField(i: number, key: "label" | "value", val: string) {
    setCustomFields((f) => f.map((cf, idx) => (idx === i ? { ...cf, [key]: val } : cf)));
  }
  function removeCustomField(i: number) {
    setCustomFields((f) => f.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const newErrors: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 3) newErrors.full_name = "اكتب اسم المخدوم الأول.";
    if (!studyYear) newErrors.study_year = "اختار السنة الدراسية.";
    if (birthDate.error) newErrors.birth_date = birthDate.error;
    const phoneRegex = /^01[0-25][0-9]{8}$/;
    if (phone && !phoneRegex.test(phone)) newErrors.phone = "رقم التليفون مش صحيح.";
    if (fatherPhone && !phoneRegex.test(fatherPhone)) newErrors.father_phone = "رقم التليفون مش صحيح.";
    if (motherPhone && !phoneRegex.test(motherPhone)) newErrors.mother_phone = "رقم التليفون مش صحيح.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    const payload = {
      full_name: fullName.trim(),
      study_year: studyYear as StudyYear,
      birth_date: birthDate.iso,
      phone: phone.trim() || undefined,
      father_phone: fatherPhone.trim() || undefined,
      mother_phone: motherPhone.trim() || undefined,
      address: address.trim() || undefined,
      hobbies: hobbies.trim() || undefined,
      favorites: favorites.trim() || undefined,
      notes: notes.trim() || undefined,
      custom_fields: customFields.filter((f) => f.label.trim() && f.value.trim()),
    };

    const result = isEdit
      ? await updateMember(member!.id, payload, isOwner ? assignedTo : undefined)
      : await createMember(payload);
    setLoading(false);

    if (!result.ok) {
      show(result.error, "error");
      return;
    }

    show(isEdit ? "اتحفظت التعديلات." : "المخدوم اتضاف بنجاح.");
    router.push(isEdit ? `/members/${member!.id}` : `/members/${(result.data as any).id}`);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Section title="البيانات الأساسية">
        <Field label="اسم المخدوم بالكامل" error={errors.full_name} required>
          <input className="input-base" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="مثلاً: مينا مجدي" autoComplete="off" />
        </Field>
        <Field label="سنة الدراسة" error={errors.study_year} required>
          <select className="input-base" value={studyYear} onChange={(e) => setStudyYear(e.target.value as StudyYear)}>
            <option value="">اختار السنة</option>
            <option value="خامسة ابتدائي">خامسة ابتدائي</option>
            <option value="سادسة ابتدائي">سادسة ابتدائي</option>
          </select>
        </Field>
        <Field label="تاريخ ميلاد المخدوم">
          <BirthDateInput defaultValue={member?.birth_date} onChange={setBirthDate} />
        </Field>
      </Section>

      {isEdit && isOwner && servants && servants.length > 0 && (
        <Section title="الخادم المسؤول">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-bone/80">نقل المخدوم لخادم تاني</label>
            <select className="input-base" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
              {servants.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.full_name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-white/40">بيظهر هنا الخدام النشطين بس. تغيير الاختيار هينقل المخدوم بالكامل للخادم الجديد.</p>
          </div>
        </Section>
      )}

      <Section title="بيانات التواصل">
        <Field label="رقم تليفون المخدوم" error={errors.phone}>
          <input className="input-base tabular-nums" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" />
        </Field>
        <Field label="رقم تليفون الأب" error={errors.father_phone}>
          <input className="input-base tabular-nums" dir="ltr" value={fatherPhone} onChange={(e) => setFatherPhone(e.target.value)} placeholder="01xxxxxxxxx" />
        </Field>
        <Field label="رقم تليفون الأم" error={errors.mother_phone}>
          <input className="input-base tabular-nums" dir="ltr" value={motherPhone} onChange={(e) => setMotherPhone(e.target.value)} placeholder="01xxxxxxxxx" />
        </Field>
        <Field label="العنوان">
          <input className="input-base" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="العنوان" />
        </Field>
      </Section>

      <Section title="بيانات شخصية">
        <Field label="الهوايات">
          <textarea className="input-base min-h-20" value={hobbies} onChange={(e) => setHobbies(e.target.value)} />
        </Field>
        <Field label="الحاجات المفضلة">
          <textarea className="input-base min-h-20" value={favorites} onChange={(e) => setFavorites(e.target.value)} />
        </Field>
        <Field label="ملاحظات">
          <textarea className="input-base min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </Section>

      <div className="surface-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-bold text-bone">تصنيفات إضافية</h3>
          <button type="button" onClick={addCustomField} className="btn-ghost !py-1.5 !px-3 text-xs">
            <Plus size={14} />
            إضافة تصنيف
          </button>
        </div>

        {customFields.length === 0 ? (
          <p className="text-sm text-white/40">مفيش تصنيفات إضافية. تقدر تضيف أي معلومة حرة زي "رياضته المفضلة".</p>
        ) : (
          <div className="space-y-3">
            {customFields.map((f, i) => (
              <div key={i} className="flex gap-2 items-start">
                <input
                  className="input-base"
                  placeholder="اسم التصنيف (مثلاً: اللون المفضل)"
                  value={f.label}
                  onChange={(e) => updateCustomField(i, "label", e.target.value)}
                />
                <input
                  className="input-base"
                  placeholder="القيمة (مثلاً: أزرق)"
                  value={f.value}
                  onChange={(e) => updateCustomField(i, "value", e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeCustomField(i)}
                  className="shrink-0 p-2.5 rounded-lg border border-white/10 text-red-300/70 hover:bg-red-500/10"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-3 justify-end">
        <button type="button" onClick={() => router.back()} className="btn-ghost">
          إلغاء
        </button>
        <button type="submit" disabled={loading} className="btn-gold min-w-32">
          {loading ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          حفظ
        </button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="surface-card p-5">
      <h3 className="font-display font-bold text-bone mb-4">{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

function Field({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-bone/80">
        {label} {required && <span className="text-gold-400">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-300">{error}</p>}
    </div>
  );
}
