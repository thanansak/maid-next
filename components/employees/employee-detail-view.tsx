"use client";

import { useState, useCallback } from "react";
import { User, Check, X, Landmark } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ContentCard } from "@/components/shared/content-card";
import { DetailField } from "@/components/shared/detail-field";
import {
  DocumentFileList,
  type DocumentItem,
} from "@/components/shared/document-file-list";
import {
  FilePreviewModal,
  type FilePreviewData,
} from "@/components/shared/file-preview-modal";
import { getFileCategory, buildPreviewUrl } from "@/lib/file-type";
import { formatThaiDate } from "@/lib/format";
import type { EmployeeData } from "@/types/employee";
import type { EmployeeFormOptions, BankOption } from "@/types/employee-options";

// ============================================================
// Types
// ============================================================

interface EmployeeDetailViewProps {
  employee: EmployeeData;
  options: EmployeeFormOptions;
}

// ============================================================
// Helpers
// ============================================================

/** Lookup a label from SelectOption[] by value */
function findLabel(options: { value: string; label: string }[], value?: string | null): string {
  if (!value) return "";
  return options.find((o) => o.value === value)?.label ?? "";
}

/** Lookup a bank option by bank_id */
function findBank(banks: BankOption[], bankId?: string | null): BankOption | undefined {
  if (!bankId) return undefined;
  return banks.find((b) => b.value === bankId);
}

/** Build a full address string from address parts */
function formatAddress(addr?: EmployeeData["addresses"]): string {
  const a = addr?.[0];
  if (!a) return "";

  const parts = [
    a.house_no && `บ้านเลขที่ ${a.house_no}`,
    a.village,
    a.building,
    a.alley && `ซอย ${a.alley}`,
    a.road && `ถนน ${a.road}`,
    a.sub_district && `ต. ${a.sub_district}`,
    a.district && `อ. ${a.district}`,
    a.province && `จ. ${a.province}`,
    a.zip_code,
  ].filter(Boolean);

  return parts.join(" ") || "";
}



// ============================================================
// Component
// ============================================================

export function EmployeeDetailView({ employee, options }: EmployeeDetailViewProps) {
  // ── File preview modal state ──
  const [previewFile, setPreviewFile] = useState<FilePreviewData | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleFileClick = useCallback((doc: DocumentItem) => {
    const previewUrl = buildPreviewUrl(doc.url);
    if (!previewUrl) return;

    const category = getFileCategory(doc.name);
    setPreviewFile({ url: previewUrl, name: doc.name, category });
    setPreviewOpen(true);
  }, []);

  const handlePreviewClose = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && previewFile?.url.startsWith("blob:")) {
        URL.revokeObjectURL(previewFile.url);
      }
      setPreviewOpen(nextOpen);
      if (!nextOpen) setPreviewFile(null);
    },
    [previewFile],
  );

  const prefix = findLabel(options.prefixes, employee.prefix_id);
  const gender = findLabel(options.genders, employee.gender_id);
  const position = findLabel(options.positions, employee.position_id);
  const education = findLabel(options.educationLevels, employee.education_level_id);
  const empType = findLabel(options.employeeTypes, employee.type);
  const address = formatAddress(employee.addresses);

  return (
    <div className="space-y-6">
      {/* ═══════════════════════════════════════════════════════
          Profile Header + ข้อมูลส่วนตัว (side-by-side)
          ═══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 xl:grid-cols-[auto_1fr] gap-6">
        <ContentCard>
          <div className="flex flex-col items-center gap-4">
            {/* Avatar */}
            {employee.avatar_url ? (
              <img
                src={employee.avatar_url}
                alt={employee.first_name}
                className="h-28 w-28 rounded-xl object-cover shadow-sm"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-xl bg-muted shadow-sm">
                <User className="h-10 w-10 text-muted-foreground" />
              </div>
            )}

            {/* Name & Badges */}
            <div className="flex flex-col items-center gap-2 text-center">
              <h2 className="text-xl font-semibold">
                {prefix && `${prefix} `}{employee.first_name} {employee.last_name}
                {employee.nickname && (
                  <span className="ml-2 text-base font-normal text-muted-foreground">
                    ({employee.nickname})
                  </span>
                )}
              </h2>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {position && <Badge variant="secondary">{position}</Badge>}
                {empType && <Badge variant="outline">{empType}</Badge>}
                <Badge
                  variant={employee.publish ? "default" : "destructive"}
                  className="gap-1"
                >
                  <span className="relative flex h-1.5 w-1.5">
                    <span className={`absolute inline-flex h-full w-full rounded-full ${employee.publish ? "bg-green-400 animate-ping" : "bg-red-400"} opacity-75`} />
                    <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${employee.publish ? "bg-green-500" : "bg-red-500"}`} />
                  </span>
                  {employee.publish ? "เผยแพร่" : "ไม่เผยแพร่"}
                </Badge>
              </div>
            </div>
          </div>
        </ContentCard>

        <ContentCard title="ข้อมูลส่วนตัว">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
            <DetailField label="คำนำหน้า" value={prefix} />
            <DetailField label="ชื่อ" value={employee.first_name} />
            <DetailField label="นามสกุล" value={employee.last_name} />
            <DetailField label="ชื่อเล่น" value={employee.nickname} />
            <DetailField label="เพศ" value={gender} />
            <DetailField
              label="วันเกิด"
              value={employee.birthday ? formatThaiDate(employee.birthday) : undefined}
            />
          </div>
        </ContentCard>
      </div>

      {/* ═══════════════════════════════════════════════════════
          ข้อมูลติดต่อ + ข้อมูลการทำงาน (side-by-side)
          ═══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ContentCard title="ข้อมูลติดต่อ">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <DetailField label="เบอร์โทรศัพท์" value={employee.phone_number} />
            <DetailField label="Line ID" value={employee.line_id} />
            <div className="sm:col-span-2">
              <DetailField label="เลขบัตรประชาชน" value={employee.citizen_id} />
            </div>
          </div>
        </ContentCard>

        <ContentCard title="ข้อมูลการทำงาน">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <DetailField label="ประเภทพนักงาน" value={empType} />
            <DetailField label="ตำแหน่ง" value={position} />
            <DetailField label="ระดับการศึกษา" value={education} />
            <DetailField label="ประกันสังคม">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                {employee.social_security_fund ? (
                  <>
                    <Check className="h-4 w-4 text-green-500" />
                    <span>จ่าย</span>
                  </>
                ) : (
                  <>
                    <X className="h-4 w-4 text-red-500" />
                    <span>ไม่จ่าย</span>
                  </>
                )}
              </div>
            </DetailField>
          </div>
        </ContentCard>
      </div>

      {/* ═══════════════════════════════════════════════════════
          ที่อยู่
          ═══════════════════════════════════════════════════════ */}
      {address && (
        <ContentCard title="ที่อยู่">
          <p className="text-sm font-medium leading-relaxed">{address}</p>
        </ContentCard>
      )}

      {/* ═══════════════════════════════════════════════════════
          บัญชีธนาคาร + ผู้ติดต่อฉุกเฉิน (side-by-side)
          ═══════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ContentCard title="บัญชีธนาคาร">
          {(employee.bank_accounts ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">ไม่มีข้อมูล</p>
          ) : (
            <div className="space-y-4">
              {employee.bank_accounts!.map((acc, i) => (
                <div
                  key={acc.id ?? i}
                  className="relative grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-lg border bg-muted/30 p-4"
                >
                  <div className="absolute -top-3 left-3 bg-background px-2 text-xs font-medium text-muted-foreground">
                    บัญชีที่ {i + 1}
                  </div>
                  <DetailField label="ธนาคาร">
                    {(() => {
                      const bank = findBank(options.banks, acc.bank_id);
                      const thaiName = bank?.label.replace(/\s*\(.*\)$/, "") ?? "";
                      return (
                        <div className="flex items-center gap-1.5 text-sm font-medium">
                          {bank?.logo_url ? (
                            <img
                              src={bank.logo_url}
                              alt={thaiName}
                              className="h-5 w-5 rounded object-contain"
                            />
                          ) : (
                            <Landmark className="h-4 w-4 text-muted-foreground" />
                          )}
                          <span>{thaiName || "—"}</span>
                        </div>
                      );
                    })()}
                  </DetailField>
                  <DetailField label="ชื่อบัญชี" value={acc.account_name} />
                  <DetailField label="เลขบัญชี" value={acc.account_number} copyable />
                </div>
              ))}
            </div>
          )}
        </ContentCard>

        <ContentCard title="ผู้ติดต่อฉุกเฉิน">
          <div className="grid grid-cols-1 gap-6">
            <DetailField label="ชื่อผู้ติดต่อ" value={employee.emergency_contact_name} />
            <DetailField label="เบอร์โทร" value={employee.emergency_phone_number} />
            <DetailField label="ความสัมพันธ์" value={employee.emergency_contact_relationship} />
          </div>
        </ContentCard>
      </div>

      {/* ═══════════════════════════════════════════════════════
          เอกสารแนบ
          ═══════════════════════════════════════════════════════ */}
      <ContentCard title="เอกสารแนบ">
        <DocumentFileList
          documents={employee.document_urls ?? []}
          onPreview={handleFileClick}
          emptyMessage="ไม่มีเอกสาร"
        />
      </ContentCard>

      {/* File Preview Modal */}
      <FilePreviewModal
        file={previewFile}
        open={previewOpen}
        onOpenChange={handlePreviewClose}
      />


    </div>
  );
}
