"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import { Home, Users, UserPlus, Menu, X, ShieldCheck, BarChart3, ScrollText, Settings, UserCircle, LogOut } from "lucide-react";

export function MobileNav({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);

  const bottomLinks =
    profile.role === "owner"
      ? [
          { href: "/", label: "الرئيسية", icon: Home },
          { href: "/members", label: "المخدومين", icon: Users },
          { href: "/members/new", label: "إضافة", icon: UserPlus },
        ]
      : [
          { href: "/", label: "الرئيسية", icon: Home },
          { href: "/members", label: "مخدومينك", icon: Users },
          { href: "/members/new", label: "إضافة", icon: UserPlus },
        ];

  const moreLinks =
    profile.role === "owner"
      ? [
          { href: "/servants", label: "الخدام", icon: ShieldCheck },
          { href: "/stats", label: "الإحصائيات", icon: BarChart3 },
          { href: "/audit-log", label: "سجل العمليات", icon: ScrollText },
          { href: "/settings", label: "الإعدادات", icon: Settings },
          { href: "/account", label: "حسابي", icon: UserCircle },
        ]
      : [{ href: "/account", label: "حسابي", icon: UserCircle }];

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-white/5 bg-ink-950/90 backdrop-blur px-4 py-3">
        <div>
          <p className="font-display font-bold text-gold-300 text-sm leading-tight">فصل البابا شنودة</p>
          <p className="text-[11px] text-cyan-200/60">خدمة خامسة وسادسة ابتدائي بنين</p>
        </div>
        <button onClick={() => setOpen(true)} className="p-2 rounded-lg border border-white/10 text-bone/80" aria-label="القائمة">
          <Menu size={20} />
        </button>
      </header>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50 bg-ink-950/95 backdrop-blur px-5 py-6 animate-fadeUp">
          <div className="flex items-center justify-between mb-6">
            <p className="font-display font-bold text-gold-300">القائمة</p>
            <button onClick={() => setOpen(false)} className="p-2 rounded-lg border border-white/10">
              <X size={20} />
            </button>
          </div>
          <div className="space-y-1">
            {[...bottomLinks, ...moreLinks].map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`nav-link ${pathname === href ? "nav-link-active" : ""}`}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}
            <button onClick={handleLogout} className="nav-link w-full text-red-300/80 mt-2">
              <LogOut size={18} />
              تسجيل الخروج
            </button>
          </div>
        </div>
      )}

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-white/5 bg-ink-950/95 backdrop-blur px-2 py-1.5 flex justify-around">
        {bottomLinks.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg text-[11px] ${
                active ? "text-gold-300" : "text-white/50"
              }`}
            >
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
