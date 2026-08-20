"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { updateSettings } from "@/lib/actions/settings";
import { useToast } from "@/components/shared/toast";
import type { ServiceSettings } from "@/types/database";

export function SettingsForm({ settings }: { settings: ServiceSettings | null }) {
  const { show } = useToast();
  const [className, setClassName] = useState(settings?.class_name ?? "فصل البابا شنودة");
  const [serviceName, setServiceName] = useState(settings?.service_name ?? "خدمة خامسة وسادسة ابتدائي بنين");
  const [description, setDescription] = useState(settings?.description ?? "");
  const [contactPhone, setContactPhone] = useState(settings?.contact_phone ?? "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const result = await updateSettings({
      class_name: className.trim(),
      service_name: serviceName.trim(),
      description: description.trim() || undefined,
      contact_phone: contactPhone.trim() || undefined,
    });
    setLoading(false);
    if (!result.ok) return show(result.error, "error");
    show("اتحفظت الإعدادات.");
  }

  return (
    <form onSubmit={handleSubmit} className="surface-card p-6 space-y-5">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-bone/80">اسم الفصل</label>
        <input className="input-base" value={className} onChange={(e) => setClassName(e.target.value)} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-bone/80">اسم الخدمة</label>
        <input className="input-base" value={serviceName} onChange={(e) => setServiceName(e.target.value)} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-bone/80">وصف الخدمة</label>
        <textarea className="input-base min-h-24" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-bone/80">رقم التواصل (اختياري)</label>
        <input className="input-base tabular-nums" dir="ltr" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
      </div>
      <div className="flex justify-end">
        <button type="submit" disabled={loading} className="btn-gold">
          {loading ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          حفظ التغييرات
        </button>
      </div>
    </form>
  );
}
