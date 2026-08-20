"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/shared/toast";

export function AccountPasswordForm() {
  const supabase = createClient();
  const { show } = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) return setError("كلمة السر لازم تكون 6 حروف على الأقل.");
    if (password !== confirm) return setError("كلمتا السر مش متطابقتين.");

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (updateError) return setError("حصل خطأ أثناء تغيير كلمة السر.");

    show("اتغيّرت كلمة السر بنجاح.");
    setPassword("");
    setConfirm("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-sm font-medium text-bone/80">كلمة السر الجديدة</label>
        <input className="input-base" dir="ltr" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-bone/80">تأكيد كلمة السر</label>
        <input className="input-base" dir="ltr" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
      </div>
      {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
      <div className="flex justify-end">
        <button type="submit" disabled={loading} className="btn-gold">
          {loading ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
          حفظ
        </button>
      </div>
    </form>
  );
}
