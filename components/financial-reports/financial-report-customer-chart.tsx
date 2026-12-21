"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Cell } from "recharts";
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
import { CHART_COLORS } from "@/lib/chart-colors";
import type { FinancialReportCustomerItem } from "@/types/financial-report";

// ============================================================
// Config
// ============================================================

const chartConfig = {
  total: {
    label: "รายรับสุทธิ",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

// ============================================================
// Component
// ============================================================

interface FinancialReportCustomerChartProps {
  data: FinancialReportCustomerItem[];
}

export function FinancialReportCustomerChart({ data }: FinancialReportCustomerChartProps) {
  if (data.length === 0) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>ลูกค้าทำรายได้สูงสุด</CardTitle>
          <CardDescription>Top 5 ลูกค้าที่มีรายรับสูงสุด</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-[280px]">
          <p className="text-sm text-muted-foreground">ไม่มีข้อมูล</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>ลูกค้าทำรายได้สูงสุด</CardTitle>
        <CardDescription>Top 5 ลูกค้าที่มีรายรับสูงสุด</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[280px] w-full">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) =>
                v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v
              }
              fontSize={12}
            />
            <YAxis
              dataKey="customer"
              type="category"
              tickLine={false}
              axisLine={false}
              width={100}
              fontSize={12}
              tickFormatter={(val) => {
                const parts = val.split(" ");
                return parts[0] || val; // โชว์แค่ชื่อ ไม่เอานามสกุลเพื่อไม่ให้รก
              }}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value: any) => `฿${formatCurrency(Number(value))}`}
                />
              }
            />
            <Bar
              dataKey="total"
              radius={[0, 4, 4, 0]}
              isAnimationActive
              animationBegin={400}
              animationDuration={1000}
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
