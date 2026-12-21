"use client";

import { Badge } from "@/components/ui/badge";
import { ContentCard } from "@/components/shared/content-card";
import { DetailField } from "@/components/shared/detail-field";
import type { CustomerData } from "@/types/customer";

// ============================================================
// Types
// ============================================================

interface CustomerDetailViewProps {
  customer: CustomerData;
}

// ============================================================
// Component
// ============================================================

export function CustomerDetailView({ customer }: CustomerDetailViewProps) {
  return (
    <div className="space-y-6">
      {/* ═══════════════════════════════════════════════════════
          Profile Header Card (no avatar)
          ═══════════════════════════════════════════════════════ */}
      <ContentCard>
        <div className="flex flex-col items-start gap-2 py-2">
          <h2 className="text-xl font-semibold">
            {customer.first_name} {customer.last_name}
            {customer.nickname && (
              <span className="ml-2 text-base font-normal text-muted-foreground">
                ({customer.nickname})
              </span>
            )}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={customer.publish ? "default" : "destructive"}
              className="gap-1"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span
                  className={`absolute inline-flex h-full w-full rounded-full ${
                    customer.publish ? "bg-green-400 animate-ping" : "bg-red-400"
                  } opacity-75`}
                />
                <span
                  className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                    customer.publish ? "bg-green-500" : "bg-red-500"
                  }`}
                />
              </span>
              {customer.publish ? "เผยแพร่" : "ไม่เผยแพร่"}
            </Badge>
          </div>
        </div>
      </ContentCard>

      {/* ═══════════════════════════════════════════════════════
          ข้อมูลติดต่อ
          ═══════════════════════════════════════════════════════ */}
      <ContentCard title="ข้อมูลติดต่อ">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <DetailField label="ชื่อ" value={customer.first_name} />
          <DetailField label="นามสกุล" value={customer.last_name} />
          <DetailField label="ชื่อเล่น" value={customer.nickname ?? undefined} />
          <DetailField label="เบอร์โทรศัพท์" value={customer.phone_number} copyable />
          <DetailField label="Line ID" value={customer.line_id ?? undefined} copyable />
        </div>
      </ContentCard>
    </div>
  );
}
