"use client";

import { useEffect, useRef, useState } from "react";

// يحول تاريخ ISO (YYYY-MM-DD) لثلاث قيم منفصلة يوم/شهر/سنة لعرضها في الحقول
function isoToParts(iso: string | null | undefined) {
  if (!iso) return { day: "", month: "", year: "" };
  const [y, m, d] = iso.split("-");
  return { day: d ?? "", month: m ?? "", year: y ?? "" };
}

export type BirthDateValue = { iso: string | null; error: string | null };

export function BirthDateInput({
  defaultValue,
  onChange,
}: {
  defaultValue?: string | null;
  onChange: (value: BirthDateValue) => void;
}) {
  const initial = isoToParts(defaultValue);
  const [day, setDay] = useState(initial.day);
  const [month, setMonth] = useState(initial.month);
  const [year, setYear] = useState(initial.year);
  const [error, setError] = useState<string | null>(null);

  const dayRef = useRef<HTMLInputElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  const yearRef = useRef<HTMLInputElement>(null);

  function onlyDigits(v: string) {
    return v.replace(/[^0-9]/g, "");
  }

  function validate(d: string, m: string, y: string) {
    if (!d && !m && !y) return { iso: null, error: null }; // الحقل اختياري بالكامل

    if (!d || !m || !y) return { iso: null, error: "اكتب تاريخ الميلاد كامل (يوم / شهر / سنة)." };

    const dn = parseInt(d, 10);
    const mn = parseInt(m, 10);
    const yn = parseInt(y, 10);

    if (y.length !== 4) return { iso: null, error: "السنة لازم تكون 4 أرقام." };
    if (dn < 1 || dn > 31) return { iso: null, error: "اليوم مش صحيح." };
    if (mn < 1 || mn > 12) return { iso: null, error: "الشهر مش صحيح." };

    // تحقق فعلي من وجود التاريخ ده (مثلاً 30/02 مش موجود)
    const date = new Date(yn, mn - 1, dn);
    const isRealDate = date.getFullYear() === yn && date.getMonth() === mn - 1 && date.getDate() === dn;
    if (!isRealDate) return { iso: null, error: "التاريخ ده مش موجود." };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date.getTime() > today.getTime()) return { iso: null, error: "متقدرش تدخل تاريخ في المستقبل." };

    if (yn < 1900) return { iso: null, error: "السنة مش صحيحة." };

    const iso = `${yn.toString().padStart(4, "0")}-${mn.toString().padStart(2, "0")}-${dn.toString().padStart(2, "0")}`;
    return { iso, error: null };
  }

  useEffect(() => {
    const result = validate(day, month, year);
    setError(result.error);
    onChange(result);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, month, year]);

  return (
    <div>
      <div className="flex items-center gap-2" dir="ltr">
        <input
          ref={dayRef}
          value={day}
          onChange={(e) => {
            const v = onlyDigits(e.target.value).slice(0, 2);
            setDay(v);
            if (v.length === 2) monthRef.current?.focus();
          }}
          inputMode="numeric"
          placeholder="DD"
          maxLength={2}
          className="input-base w-16 text-center tabular-nums"
        />
        <span className="text-white/30">/</span>
        <input
          ref={monthRef}
          value={month}
          onChange={(e) => {
            const v = onlyDigits(e.target.value).slice(0, 2);
            setMonth(v);
            if (v.length === 2) yearRef.current?.focus();
          }}
          inputMode="numeric"
          placeholder="MM"
          maxLength={2}
          className="input-base w-16 text-center tabular-nums"
        />
        <span className="text-white/30">/</span>
        <input
          ref={yearRef}
          value={year}
          onChange={(e) => setYear(onlyDigits(e.target.value).slice(0, 4))}
          inputMode="numeric"
          placeholder="YYYY"
          maxLength={4}
          className="input-base w-24 text-center tabular-nums"
        />
      </div>
      <p className="mt-1 text-xs text-white/40">الصيغة: يوم / شهر / سنة — مثال: 15 / 08 / 2004</p>
      {error && <p className="mt-1 text-xs text-red-300">{error}</p>}
    </div>
  );
}
