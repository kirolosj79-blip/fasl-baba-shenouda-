"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import {
  Home,
  Users,
  UserPlus,
  ShieldCheck,
  BarChart3,
  ScrollText,
  Settings,
  UserCircle,
  LogOut,
} from "lucide-react";
import { CopticOrnament } from "@/components/shared/ornament";

const servantLinks = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/members", label: "المخدومين بتوعي", icon: Users },
  { href: "/members/new", label: "إضافة مخدوم", icon: UserPlus },
  { href: "/account", label: "حسابي", icon: UserCircle },
];

const ownerLinks = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/members", label: "كل المخدومين", icon: Users },
  { href: "/members/new", label: "إضافة مخدوم", icon: UserPlus },
  { href: "/servants", label: "الخدام", icon: ShieldCheck },
  { href: "/stats", label: "التقارير والإحصائيات", icon: BarChart3 },
  { href: "/audit-log", label: "سجل العمليات", icon: ScrollText },
  { href: "/settings", label: "الإعدادات", icon: Settings },
  { href: "/account", label: "حسابي", icon: UserCircle },
];

export function Sidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const links = profile.role === "owner" ? ownerLinks : servantLinks;

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="hidden lg:flex lg:flex-col w-72 shrink-0 border-l border-white/5 bg-ink-950 px-4 py-6">
      <div className="px-2 mb-6">
        <h2 className="font-display font-extrabold text-lg text-transparent bg-clip-text bg-gradient-to-b from-gold-200 to-gold-400">
          فصل البابا شنودة
        </h2>
        <p className="text-xs text-cyan-200/70 mt-0.5">خدمة خامسة وسادسة ابتدائي بنين</p>
        <CopticOrnament className="w-full mt-3" />
      </div>

      <nav className="flex-1 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={`nav-link ${active ? "nav-link-active" : ""}`}>
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-white/5 pt-4">
        <div className="px-2 mb-3">
          <p className="text-sm font-semibold text-bone">{profile.full_name}</p>
          <p className="text-xs text-white/40">{profile.role === "owner" ? "أمين الخدمة" : "خادم"}</p>
        </div>
        <button onClick={handleLogout} className="nav-link w-full text-red-300/80 hover:text-red-300 hover:bg-red-500/10">
          <LogOut size={18} />
          تسجيل الخروج
        </button>
      </div>
    </aside>
  );
}
