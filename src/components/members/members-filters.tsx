"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { Search } from "lucide-react";

export function MembersFilters({
  isOwner,
  servants,
}: {
  isOwner: boolean;
  servants: { id: string; full_name: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [, startTransition] = useTransition();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParam("q", q);
  }

  return (
    <div className="surface-card p-4 flex flex-col sm:flex-row gap-3">
      <form onSubmit={handleSearchSubmit} className="relative flex-1">
        <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث بالاسم أو رقم التليفون..."
          className="input-base pr-9"
        />
      </form>

      <select
        defaultValue={searchParams.get("year") ?? ""}
        onChange={(e) => updateParam("year", e.target.value)}
        className="input-base sm:w-48"
      >
        <option value="">كل السنوات</option>
        <option value="خامسة ابتدائي">خامسة ابتدائي</option>
        <option value="سادسة ابتدائي">سادسة ابتدائي</option>
      </select>

      {isOwner && (
        <select
          defaultValue={searchParams.get("servant") ?? ""}
          onChange={(e) => updateParam("servant", e.target.value)}
          className="input-base sm:w-52"
        >
          <option value="">كل الخدام</option>
          {servants.map((s) => (
            <option key={s.id} value={s.id}>
              {s.full_name}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
