"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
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
import type { ContractStatusItem } from "@/types/dashboard";

// ============================================================
// Config
// ============================================================

const chartConfig = {
  count: {
    label: "จำนวน",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

// ============================================================
// Component
// ============================================================

interface ContractStatusChartProps {
  data: ContractStatusItem[];
}

export function ContractStatusChart({ data }: ContractStatusChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>สัญญาตามสถานะ</CardTitle>
        <CardDescription>สรุปสถานะสัญญาลูกค้าทั้งหมด</CardDescription>
      </CardHeader>
      <CardContent className="px-2 sm:px-6">
        <ChartContainer
          config={chartConfig}
          className="h-[250px] w-full sm:h-[300px]"
        >
          <BarChart
            data={data}
            accessibilityLayer
            margin={{ left: -8, right: 8 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="status"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={12}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
              width={30}
              fontSize={11}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar
              dataKey="count"
              fill="var(--color-count)"
              radius={[6, 6, 0, 0]}
              isAnimationActive
              animationBegin={300}
              animationDuration={1000}
              animationEasing="ease-in-out"
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
