"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BrandTitle } from "@/components/shared/ornament";
import { LogIn, Loader2, Eye, EyeOff } from "lucide-react";

// اسم المستخدم مش إيميل حقيقي، فبنكوّن إيميل داخلي ثابت للتعامل مع Supabase Auth
const EMAIL_DOMAIN = "faslbabashenouda.local";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!username.trim()) {
      setError("اكتب اسم المستخدم.");
      return;
    }
    if (!password) {
      setError("اكتب كلمة السر.");
      return;
    }

    setLoading(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: `${username.trim().toLowerCase()}@${EMAIL_DOMAIN}`,
      password,
    });

    if (signInError) {
      setLoading(false);
      setError("اسم المستخدم أو كلمة السر غلط.");
      return;
    }

    // تحقق إن الحساب مفعّل
    const { data: profile } = await supabase
      .from("profiles")
      .select("is_active, full_name")
      .eq("id", data.user.id)
      .single();

    if (profile && !profile.is_active) {
      await supabase.auth.signOut();
      setLoading(false);
      setError("الحساب ده متعطل حاليًا. كلم أمين الخدمة.");
      return;
    }

    await supabase.from("audit_log").insert({
      actor_id: data.user.id,
      actor_name: profile ? username.trim() : username.trim(),
      action: "login",
      details: `${username.trim()} سجّل دخول`,
    });

    router.push("/");
    router.refresh();
  }

  return (
    <div className="relative min-h-screen bg-ink-950 bg-radial-fade flex items-center justify-center px-4 py-10">
      <div className="pointer-events-none absolute inset-0 opacity-[0.04]" style={{
        backgroundImage:
          "repeating-linear-gradient(45deg, #C9A227 0, #C9A227 1px, transparent 1px, transparent 14px)",
      }} />

      <div className="relative w-full max-w-sm animate-fadeUp">
        <div className="mb-8">
          <BrandTitle size="lg" />
        </div>

        <form
          onSubmit={handleSubmit}
          className="surface-card p-6 sm:p-8 space-y-5"
        >
          <div>
            <label className="mb-1.5 block text-sm font-medium text-bone/80">اسم المستخدم</label>
            <input
              className="input-base"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="مثلاً: كيرلس"
              autoComplete="username"
              dir="rtl"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-bone/80">كلمة السر</label>
            <div className="relative">
              <input
                className="input-base pl-10"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                dir="rtl"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-gold-300"
                tabIndex={-1}
                aria-label="إظهار كلمة السر"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-gold w-full">
            {loading ? <Loader2 size={17} className="animate-spin" /> : <LogIn size={17} />}
            دخول
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-white/30">
          نظام داخلي خاص بخدام الفصل — البيانات سرّية ومحمية.
        </p>
      </div>
    </div>
  );
}
