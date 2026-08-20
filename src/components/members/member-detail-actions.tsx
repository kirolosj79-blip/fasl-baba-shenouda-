"use client";

import { useState } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { DeleteMemberDialog } from "@/components/members/delete-member-dialog";

export function MemberDetailActions({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex gap-2">
      <Link href={`/members/${id}/edit`} className="btn-ghost">
        <Pencil size={16} />
        تعديل
      </Link>
      <button onClick={() => setOpen(true)} className="btn-danger">
        <Trash2 size={16} />
        حذف
      </button>
      <DeleteMemberDialog open={open} onClose={() => setOpen(false)} id={id} name={name} redirectAfter="/members" />
    </div>
  );
}
