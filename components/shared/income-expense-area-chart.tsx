"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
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
import { cn } from "@/lib/utils";

// ============================================================
// Config
// ============================================================

const chartConfig = {
  income: {
    label: "รายรับ",
    color: "var(--chart-1)",
  },
  expense: {
    label: "รายจ่าย",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

// ============================================================
// Types
// ============================================================

export interface IncomeExpenseDataItem {
  month: string;
  income: number;
  expense: number;
}

interface IncomeExpenseAreaChartProps {
  data: IncomeExpenseDataItem[];
  title: string;
  description?: string;
  /** Unique prefix for SVG gradient IDs to avoid collisions when
   *  multiple instances exist on the same page */
  gradientIdPrefix?: string;
  className?: string;
}

// ============================================================
// Helpers
// ============================================================

function formatAxisValue(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}k`;
  return String(v);
}

// ============================================================
// Component
// ============================================================

export function IncomeExpenseAreaChart({
  data,
  title,
  description,
  gradientIdPrefix = "shared",
  className,
}: IncomeExpenseAreaChartProps) {
  const incomeGradientId = `${gradientIdPrefix}-fill-income`;
  const expenseGradientId = `${gradientIdPrefix}-fill-expense`;

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <ChartContainer
          config={chartConfig}
          className="h-[250px] w-full sm:h-[300px]"
        >
          <AreaChart
            data={data}
            accessibilityLayer
            margin={{ left: -8, right: 8 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={12}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={50}
              fontSize={11}
              tickFormatter={formatAxisValue}
            />
            <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
            <defs>
              <linearGradient id={incomeGradientId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-income)"
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-income)"
                  stopOpacity={0.05}
                />
              </linearGradient>
              <linearGradient id={expenseGradientId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-expense)"
                  stopOpacity={0.4}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-expense)"
                  stopOpacity={0.05}
                />
              </linearGradient>
            </defs>
            <Area
              type="natural"
              dataKey="income"
              stroke="var(--color-income)"
              fill={`url(#${incomeGradientId})`}
              strokeWidth={2}
              isAnimationActive
              animationBegin={200}
              animationDuration={1200}
              animationEasing="ease-in-out"
            />
            <Area
              type="natural"
              dataKey="expense"
              stroke="var(--color-expense)"
              fill={`url(#${expenseGradientId})`}
              strokeWidth={2}
              isAnimationActive
              animationBegin={600}
              animationDuration={1200}
              animationEasing="ease-in-out"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
