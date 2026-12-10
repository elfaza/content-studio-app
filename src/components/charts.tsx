"use client";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
const compact = new Intl.NumberFormat("en", { notation: "compact" });

export function ViewsChart({
  points,
}: {
  points: { date: string; views: number | null; platform?: string }[];
}) {
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points}>
          <defs>
            <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--chart)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={(v) => String(v).slice(5)}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted)", fontSize: 13 }}
            minTickGap={35}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted)", fontSize: 13 }}
            width={48}
            tickFormatter={(v) => compact.format(Number(v))}
          />
          <Tooltip
            contentStyle={{
              background: "var(--panel)",
              border: "1px solid var(--line)",
              borderRadius: 10,
              color: "var(--text)",
            }}
            labelStyle={{ color: "var(--text)" }}
          />
          <Area
            isAnimationActive={false}
            type="linear"
            dataKey="views"
            name="Recorded views"
            stroke="var(--chart)"
            strokeWidth={2}
            fill="url(#viewsFill)"
            connectNulls={false}
            dot={{ r: 4, fill: "var(--chart)" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export function CategoryChart({
  points,
}: {
  points: { category: string; views: number }[];
}) {
  // One row each needs room for its label, so only the strongest categories show.
  const top = points.slice(0, 8);
  const short = (label: string) =>
    label.length > 19 ? label.slice(0, 18).trimEnd() + "…" : label;
  return (
    <div className="chart category-chart" style={{ height: top.length * 40 }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={top} layout="vertical" margin={{ left: 8, right: 8 }}>
          <XAxis type="number" hide />
          <YAxis
            dataKey="category"
            type="category"
            width={160}
            tickFormatter={short}
            interval={0}
            tick={{ fill: "var(--muted)", fontSize: 13 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "var(--panel)",
              border: "1px solid var(--line)",
              borderRadius: 10,
            }}
          />
          <Bar
            dataKey="views"
            fill="var(--chart)"
            radius={[0, 4, 4, 0]}
            barSize={14}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
