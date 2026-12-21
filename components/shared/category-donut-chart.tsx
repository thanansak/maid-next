"use client";

import { Cell, Pie, PieChart } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { formatCurrency } from "@/lib/format";
import { CHART_COLORS, type ChartColorPalette } from "@/lib/chart-colors";
import { cn } from "@/lib/utils";

// ============================================================
// Types
// ============================================================

export interface CategoryDonutItem {
  category: string;
  total: number;
}

interface CategoryDonutChartProps {
  data: CategoryDonutItem[];
  title: string;
  description?: string;
  /** Override color palette. Defaults to the centralized CHART_COLORS. */
  colors?: ChartColorPalette;
  /** Message shown when data is empty */
  emptyMessage?: string;
  className?: string;
}

// ============================================================
// Component
// ============================================================

export function CategoryDonutChart({
  data,
  title,
  description,
  colors = CHART_COLORS,
  emptyMessage = "ไม่มีข้อมูล",
  className,
}: CategoryDonutChartProps) {
  // Build dynamic chart config
  const chartConfig: ChartConfig = {};
  data.forEach((item, i) => {
    chartConfig[item.category] = {
      label: item.category,
      color: colors[i % colors.length],
    };
  });

  const total = data.reduce((sum, d) => sum + d.total, 0);

  if (data.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[220px]">
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <ChartContainer
          config={chartConfig}
          className="mx-auto h-[220px] w-full max-w-[220px]"
        >
          <PieChart accessibilityLayer>
            <ChartTooltip content={<ChartTooltipContent />} />
            <Pie
              data={data}
              dataKey="total"
              nameKey="category"
              innerRadius={55}
              outerRadius={90}
              strokeWidth={2}
              stroke="hsl(var(--background))"
              isAnimationActive
              animationBegin={300}
              animationDuration={1200}
              animationEasing="ease-in-out"
            >
              {data.map((_, i) => (
                <Cell key={i} fill={colors[i % colors.length]} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>

        {/* Legend */}
        <div className="grid w-full gap-2">
          {data.map((item, i) => {
            const pct = total > 0 ? ((item.total / total) * 100).toFixed(1) : 0;
            return (
              <div
                key={i}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 rounded-sm shrink-0"
                    style={{ backgroundColor: colors[i % colors.length] }}
                  />
                  <span className="text-muted-foreground truncate">
                    {item.category}
                  </span>
                </div>
                <span className="font-medium tabular-nums whitespace-nowrap">
                  {formatCurrency(item.total)}{" "}
                  <span className="text-muted-foreground text-xs">
                    ({pct}%)
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
