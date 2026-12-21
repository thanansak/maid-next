"use client";

import { Area, AreaChart, ResponsiveContainer, YAxis } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { StatData } from "@/types/dashboard";

// ============================================================
// Helpers
// ============================================================

function calcPercentChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

// ============================================================
// Component
// ============================================================

interface StatCardProps {
  title: string;
  data: StatData;
  color: string;
  prefix?: string;
  suffix?: string;
  /** Use integer formatting instead of currency */
  isInteger?: boolean;
}

export function StatCard({
  title,
  data,
  color,
  prefix = "",
  suffix = "",
  isInteger = false,
}: StatCardProps) {
  const percent = calcPercentChange(data.current, data.previous);
  const isUp = percent > 0;
  const isNeutral = percent === 0;

  const displayValue = isInteger
    ? data.current.toLocaleString()
    : formatCurrency(data.current);

  // Sparkline data
  const sparkData = data.daily.map((v, i) => ({ i, v }));

  return (
    <Card className="relative overflow-hidden">
      <CardContent className="flex items-center justify-between gap-4 p-5">
        {/* Left: text */}
        <div className="space-y-1">
          <p className="text-muted-foreground text-sm">{title}</p>
          <p className="text-2xl font-bold tracking-tight">
            {prefix}
            {displayValue}
            {suffix}
          </p>
          <p
            className={`text-xs font-medium ${
              isNeutral
                ? "text-muted-foreground"
                : isUp
                  ? "text-emerald-500"
                  : "text-red-500"
            }`}
          >
            {isUp ? "↗" : isNeutral ? "→" : "↘"} {Math.abs(percent)}%{" "}
            <span className="text-muted-foreground font-normal">
              vs เดือนก่อน
            </span>
          </p>
        </div>

        {/* Right: sparkline */}
        {sparkData.length > 1 && (
          <div className="h-12 w-24 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkData}>
                <defs>
                  <linearGradient
                    id={`grad-${color}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <YAxis hide domain={["dataMin - 1", "dataMax + 1"]} />
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={color}
                  strokeWidth={2}
                  fill={`url(#grad-${color})`}
                  dot={false}
                  isAnimationActive
                  animationBegin={200}
                  animationDuration={800}
                  animationEasing="ease-in-out"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
