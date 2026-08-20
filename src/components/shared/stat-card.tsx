import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = "gold",
  href,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent?: "gold" | "cyan";
  href?: string;
}) {
  const content = (
    <div className="surface-card p-5 flex items-center gap-4 transition hover:border-gold-400/30 group">
      <div
        className={`shrink-0 rounded-xl p-3 ${
          accent === "gold" ? "bg-gold-400/10 text-gold-300" : "bg-cyan-400/10 text-cyan-300"
        }`}
      >
        <Icon size={22} />
      </div>
      <div>
        <p className="text-2xl font-display font-bold text-bone">{value}</p>
        <p className="text-xs text-white/50 mt-0.5">{label}</p>
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}
