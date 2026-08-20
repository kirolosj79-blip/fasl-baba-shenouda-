"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2 } from "lucide-react";
import { deleteMember } from "@/lib/actions/members";
import { useToast } from "@/components/shared/toast";

export function DeleteMemberDialog({
  open,
  onClose,
  id,
  name,
  redirectAfter,
}: {
  open: boolean;
  onClose: () => void;
  id: string;
  name: string;
  redirectAfter?: string;
}) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { show } = useToast();

  if (!open) return null;

  async function handleDelete() {
    setLoading(true);
    const result = await deleteMember(id, name);
    setLoading(false);
    if (!result.ok) {
      show(result.error, "error");
      return;
    }
    show("اتحذفت بيانات المخدوم.");
    onClose();
    if (redirectAfter) router.push(redirectAfter);
    router.refresh();
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur-sm px-4 py-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="surface-card w-full max-w-sm p-6 animate-fadeUp my-auto max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-400">
          <AlertTriangle size={22} />
        </div>
        <p className="text-center text-bone font-medium">متأكد إنك عايز تحذف بيانات المخدوم؟</p>
        <p className="text-center text-sm text-white/50 mt-1">{name} — الإجراء ده مش هيتراجع.</p>

        <div className="mt-6 flex gap-3">
          <button onClick={onClose} className="btn-ghost flex-1">
            إلغاء
          </button>
          <button onClick={handleDelete} disabled={loading} className="btn-danger flex-1">
            {loading && <Loader2 size={16} className="animate-spin" />}
            حذف
          </button>
        </div>
      </div>
    </div>
  );
}
