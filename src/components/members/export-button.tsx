"use client";

import { useState, useRef, useEffect } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";

export function ExportButton({ members }: { members: any[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  function buildRows() {
    return members.map((m) => ({
      الاسم: m.full_name,
      السنة: m.study_year,
      "رقم الهاتف": m.phone ?? "",
      الأب: m.father_phone ?? "",
      الأم: m.mother_phone ?? "",
      العنوان: m.address ?? "",
      الخادم: m.servant?.full_name ?? "",
      "تاريخ الإضافة": new Date(m.created_at).toLocaleDateString("ar-EG"),
    }));
  }

  async function exportCSV() {
    const Papa = (await import("papaparse")).default;
    const csv = Papa.unparse(buildRows());
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    downloadBlob(blob, "المخدومين.csv");
    setOpen(false);
  }

  async function exportExcel() {
    const XLSX = await import("xlsx");
    const ws = XLSX.utils.json_to_sheet(buildRows());
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "المخدومين");
    XLSX.writeFile(wb, "المخدومين.xlsx");
    setOpen(false);
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="btn-ghost">
        <Download size={16} />
        تصدير
      </button>
      {open && (
        <div className="absolute left-0 mt-2 w-44 surface-card p-1.5 z-20 animate-fadeUp">
          <button onClick={exportExcel} className="nav-link w-full !py-2 text-sm">
            <FileSpreadsheet size={16} className="text-gold-300" />
            Excel
          </button>
          <button onClick={exportCSV} className="nav-link w-full !py-2 text-sm">
            <FileText size={16} className="text-cyan-300" />
            CSV
          </button>
        </div>
      )}
    </div>
  );
}
