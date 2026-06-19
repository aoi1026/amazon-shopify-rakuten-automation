"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SalesPoint } from "@/lib/types";
import { compactYen, yen } from "@/lib/analytics";

export function RevenueChart({ data }: { data: SalesPoint[] }) {
  const chartData = data.map((p) => ({
    date: p.date.slice(5).replace("-", "/"),
    revenue: p.revenue,
    orders: p.orders,
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4f6bed" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#4f6bed" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#eef1f7" vertical={false} />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} minTickGap={28} />
          <YAxis tickFormatter={(v) => compactYen(v as number)} tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} width={56} />
          <Tooltip
            formatter={(v: number) => [yen(v), "売上"]}
            labelFormatter={(l) => `${l}`}
            contentStyle={{ borderRadius: 12, border: "1px solid #e6e9f2", fontSize: 12, boxShadow: "0 4px 12px rgba(16,24,40,0.08)" }}
          />
          <Area type="monotone" dataKey="revenue" stroke="#4f6bed" strokeWidth={2} fill="url(#rev)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
