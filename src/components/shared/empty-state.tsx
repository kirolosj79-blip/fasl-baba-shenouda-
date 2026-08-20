import Link from "next/link";
import { UserX2 } from "lucide-react";

export function EmptyState({
  title = "لسه مفيش مخدومين مضافين.",
  ctaHref = "/members/new",
  ctaLabel = "+ إضافة مخدوم",
}: {
  title?: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="surface-card flex flex-col items-center justify-center gap-4 py-16 px-6 text-center">
      <div className="rounded-full bg-white/5 p-4 text-white/30">
        <UserX2 size={28} />
      </div>
      <p className="text-white/60 text-sm">{title}</p>
      <Link href={ctaHref} className="btn-gold">
        {ctaLabel}
      </Link>
    </div>
  );
}
