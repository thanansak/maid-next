"use client";

import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { FinancialReportSummary } from "@/types/financial-report";

import { ArrowDownRight, ArrowUpRight, Wallet, Percent } from "lucide-react";

// ============================================================
// Types
// ============================================================

interface FinancialReportSummaryCardsProps {
  summary: FinancialReportSummary;
}

// ============================================================
// Component
// ============================================================

export function FinancialReportSummaryCards({ summary }: FinancialReportSummaryCardsProps) {
  const isProfit = summary.net_profit >= 0;
  const isMarginPositive = summary.profit_margin_percentage >= 0;

  const cards = [
    {
      label: "รายรับรวม",
      value: summary.total_income,
      isPercentage: false,
      icon: <ArrowUpRight className="h-4 w-4 text-emerald-500" />,
    },
    {
      label: "รายจ่ายรวม",
      value: summary.total_expense,
      isPercentage: false,
      icon: <ArrowDownRight className="h-4 w-4 text-rose-500" />,
    },
    {
      label: "กำไรสุทธิ",
      value: summary.net_profit,
      isPercentage: false,
      icon: <Wallet className={`h-4 w-4 ${isProfit ? "text-emerald-500" : "text-rose-500"}`} />,
      subtext: isProfit ? "↗ กำไร" : "↘ ขาดทุน",
      subtextColor: isProfit ? "text-emerald-500" : "text-rose-500",
    },
    {
      label: "อัตรากำไร (Margin)",
      value: summary.profit_margin_percentage,
      isPercentage: true,
      icon: <Percent className={`h-4 w-4 ${isMarginPositive ? "text-emerald-500" : "text-rose-500"}`} />,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="overflow-hidden shadow-sm transition-shadow hover:shadow-md">
          <CardContent className="p-6">
            <div className="flex flex-row items-center justify-between pb-2">
              <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
              {card.icon}
            </div>
            <div className="flex flex-col">
              <p className="text-3xl font-bold tracking-tight text-foreground">
                {card.isPercentage
                  ? `${card.value}%`
                  : `฿${formatCurrency(Math.abs(card.value))}`}
              </p>
              {card.subtext && (
                <p className={`text-xs mt-1.5 font-medium ${card.subtextColor}`}>
                  {card.subtext}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
