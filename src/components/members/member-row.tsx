"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { DeleteMemberDialog } from "@/components/members/delete-member-dialog";

export function MemberRow({
  member,
  showServant,
  view,
}: {
  member: any;
  showServant: boolean;
  canDelete: boolean;
  view: "row" | "card";
}) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const date = new Date(member.created_at).toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const actions = (
    <div className="flex items-center gap-1.5">
      <Link href={`/members/${member.id}`} className="p-1.5 rounded-md text-white/50 hover:text-cyan-300 hover:bg-cyan-300/10" title="عرض">
        <Eye size={16} />
      </Link>
      <Link href={`/members/${member.id}/edit`} className="p-1.5 rounded-md text-white/50 hover:text-gold-300 hover:bg-gold-300/10" title="تعديل">
        <Pencil size={16} />
      </Link>
      <button
        onClick={() => setDeleteOpen(true)}
        className="p-1.5 rounded-md text-white/50 hover:text-red-300 hover:bg-red-400/10"
        title="حذف"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  if (view === "row") {
    return (
      <>
        <tr className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition">
          <td className="px-4 py-3 font-medium text-bone">
            <Link href={`/members/${member.id}`} className="hover:text-gold-300">
              {member.full_name}
            </Link>
          </td>
          <td className="px-4 py-3 text-white/60">{member.study_year}</td>
          <td className="px-4 py-3 text-white/60 tabular-nums">{member.phone || "—"}</td>
          <td className="px-4 py-3 text-white/60 tabular-nums">{member.father_phone || "—"}</td>
          <td className="px-4 py-3 text-white/60 tabular-nums">{member.mother_phone || "—"}</td>
          {showServant && <td className="px-4 py-3 text-white/60">{member.servant?.full_name ?? "—"}</td>}
          <td className="px-4 py-3 text-white/40">{date}</td>
          <td className="px-4 py-3">{actions}</td>
        </tr>
        <DeleteMemberDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} id={member.id} name={member.full_name} />
      </>
    );
  }

  return (
    <>
      <div className="surface-card p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link href={`/members/${member.id}`} className="font-semibold text-bone hover:text-gold-300">
              {member.full_name}
            </Link>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <span className="chip">{member.study_year}</span>
              {showServant && member.servant?.full_name && (
                <span className="chip !border-white/15 !text-white/60 !bg-white/[0.03]">{member.servant.full_name}</span>
              )}
            </div>
          </div>
          {actions}
        </div>
        <div className="mt-3 pt-3 border-t border-white/5 grid grid-cols-2 gap-y-1.5 text-xs text-white/50">
          <span>📱 {member.phone || "—"}</span>
          <span>👨 {member.father_phone || "—"}</span>
          <span>👩 {member.mother_phone || "—"}</span>
          <span>🗓 {date}</span>
        </div>
      </div>
      <DeleteMemberDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} id={member.id} name={member.full_name} />
    </>
  );
}
