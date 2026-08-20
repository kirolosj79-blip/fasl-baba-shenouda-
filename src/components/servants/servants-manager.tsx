"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, KeyRound, Ban, CheckCircle, Loader2, ShieldCheck } from "lucide-react";
import { createServant, updateServant } from "@/lib/actions/servants";
import { useToast } from "@/components/shared/toast";
import { BirthDateInput, type BirthDateValue } from "@/components/shared/birth-date-input";
import type { Profile } from "@/types/database";

type ServantRow = Profile & { memberCount: number };

export function ServantsManager({ servants }: { servants: ServantRow[] }) {
  const [formOpen, setFormOpen] = useState(false);
  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={() => setFormOpen(true)} className="btn-gold">
          <UserPlus size={17} />
          إضافة خادم
        </button>
      </div>

      {servants.length === 0 ? (
        <p className="surface-card p-8 text-center text-white/50 text-sm">لسه مفيش خدام مضافين.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {servants.map((s) => (
            <ServantCard key={s.id} servant={s} />
          ))}
        </div>
      )}

      {formOpen && <AddServantModal onClose={() => setFormOpen(false)} />}
    </div>
  );
}

function ServantCard({ servant }: { servant: ServantRow }) {
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { show } = useToast();

  async function toggleActive() {
    setLoading(true);
    const result = await updateServant(servant.id, { is_active: !servant.is_active });
    setLoading(false);
    if (!result.ok) return show(result.error, "error");
    show(servant.is_active ? "اتعطل الحساب." : "اتفعّل الحساب.");
    router.refresh();
  }

  return (
    <div className="surface-card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-bone flex items-center gap-2">
            <ShieldCheck size={16} className="text-gold-300" />
            {servant.full_name}
          </p>
          <p className="text-xs text-white/40 mt-1">@{servant.username}</p>
        </div>
        <span className={`chip ${servant.is_active ? "" : "!border-red-400/30 !text-red-300"}`}>
          {servant.is_active ? "مفعّل" : "متعطل"}
        </span>
      </div>

      <p className="text-sm text-white/50 mt-3">
        {servant.memberCount} مخدوم مسجّل
        {servant.birth_date && ` • تاريخ الميلاد: ${new Date(servant.birth_date).toLocaleDateString("ar-EG")}`}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => setPasswordOpen(true)} className="btn-ghost !py-1.5 !px-3 text-xs">
          <KeyRound size={14} />
          تغيير كلمة السر
        </button>
        <button
          onClick={toggleActive}
          disabled={loading}
          className={`!py-1.5 !px-3 text-xs inline-flex items-center gap-1.5 rounded-lg border transition ${
            servant.is_active
              ? "border-red-500/30 text-red-300 hover:bg-red-500/10"
              : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
          }`}
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : servant.is_active ? <Ban size={14} /> : <CheckCircle size={14} />}
          {servant.is_active ? "تعطيل الحساب" : "إعادة تفعيل"}
        </button>
      </div>

      {passwordOpen && <ChangePasswordModal servantId={servant.id} onClose={() => setPasswordOpen(false)} />}
    </div>
  );
}

function AddServantModal({ onClose }: { onClose: () => void }) {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [birthDate, setBirthDate] = useState<BirthDateValue>({ iso: null, error: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { show } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (fullName.trim().length < 3) return setError("اكتب اسم الخادم بالكامل.");
    if (username.trim().length < 3) return setError("اسم المستخدم لازم يكون 3 حروف على الأقل.");
    if (password.length < 6) return setError("كلمة السر لازم تكون 6 حروف على الأقل.");
    if (birthDate.error) return setError(birthDate.error);

    setLoading(true);
    const result = await createServant({ full_name: fullName.trim(), username: username.trim(), password, birth_date: birthDate.iso });
    setLoading(false);
    if (!result.ok) return setError(result.error);

    show("اتضاف الخادم بنجاح.");
    onClose();
    router.refresh();
  }

  return (
    <Modal onClose={onClose} title="إضافة خادم جديد">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm text-bone/80">اسم الخادم</label>
          <input className="input-base" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="off" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-bone/80">اسم المستخدم (بالإنجليزي)</label>
          <input className="input-base" dir="ltr" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. kirillos" autoComplete="off" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-bone/80">كلمة السر</label>
          <input className="input-base" dir="ltr" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm text-bone/80">تاريخ الميلاد (اختياري)</label>
          <BirthDateInput onChange={setBirthDate} />
        </div>
        {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-ghost">إلغاء</button>
          <button type="submit" disabled={loading} className="btn-gold">
            {loading && <Loader2 size={16} className="animate-spin" />}
            حفظ
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ChangePasswordModal({ servantId, onClose }: { servantId: string; onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { show } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) return setError("كلمة السر لازم تكون 6 حروف على الأقل.");
    setLoading(true);
    const result = await updateServant(servantId, { password });
    setLoading(false);
    if (!result.ok) return setError(result.error);
    show("اتغيّرت كلمة السر.");
    onClose();
  }

  return (
    <Modal onClose={onClose} title="تغيير كلمة السر">
      <form onSubmit={handleSubmit} className="space-y-4">
        <input className="input-base" dir="ltr" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة السر الجديدة" autoComplete="new-password" />
        {error && <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-ghost">إلغاء</button>
          <button type="submit" disabled={loading} className="btn-gold">
            {loading && <Loader2 size={16} className="animate-spin" />}
            حفظ
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4 py-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="surface-card w-full max-w-sm p-6 animate-fadeUp my-auto max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display font-bold text-bone mb-4">{title}</h3>
        {children}
      </div>
    </div>
  );
}
