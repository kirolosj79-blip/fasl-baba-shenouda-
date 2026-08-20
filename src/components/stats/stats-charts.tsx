"use client";

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";

const GOLD = "#C9A227";
const CYAN = "#4FC0C4";
const PALETTE = ["#C9A227", "#4FC0C4", "#DCB75C", "#79D6D8", "#8C6D18", "#369BA0"];

export function StatsCharts({
  yearCounts,
  servantCounts,
}: {
  yearCounts: { name: string; value: number }[];
  servantCounts: { name: string; value: number }[];
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="surface-card p-5">
        <h3 className="font-display font-bold text-bone mb-4">حسب السنة الدراسية</h3>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={yearCounts} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
              {yearCounts.map((_, i) => (
                <Cell key={i} fill={i === 0 ? GOLD : CYAN} stroke="#0B0B0C" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: "#17171A", border: "1px solid rgba(201,162,39,0.2)", borderRadius: 10, color: "#F3EFE6" }} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex justify-center gap-4 mt-2 text-xs text-white/60">
          {yearCounts.map((c, i) => (
            <span key={c.name} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: i === 0 ? GOLD : CYAN }} />
              {c.name} ({c.value})
            </span>
          ))}
        </div>
      </div>

      <div className="surface-card p-5">
        <h3 className="font-display font-bold text-bone mb-4">عدد المخدومين لكل خادم</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={servantCounts} layout="vertical" margin={{ right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
            <XAxis type="number" stroke="rgba(255,255,255,0.3)" fontSize={12} allowDecimals={false} />
            <YAxis type="category" dataKey="name" stroke="rgba(255,255,255,0.5)" fontSize={12} width={80} />
            <Tooltip contentStyle={{ background: "#17171A", border: "1px solid rgba(201,162,39,0.2)", borderRadius: 10, color: "#F3EFE6" }} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {servantCounts.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
