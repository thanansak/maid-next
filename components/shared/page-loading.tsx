"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

// ============================================================
// Types
// ============================================================

interface PageLoadingProps {
  message?: string;
  /** ใช้ true สำหรับ loading เต็มจอ (เช่น ตอน auth check) */
  fullScreen?: boolean;
  /** จำนวน ms ที่รอก่อนจะแสดง loading (default: 200) — ถ้า data มาก่อน จะไม่เห็น loading เลย */
  delay?: number;
}

// ============================================================
// Component
// ============================================================

/**
 * Shared loading component — แสดง GIF animation พร้อมข้อความ
 * จะไม่แสดงทันที แต่รอ `delay` ms ก่อน เพื่อป้องกันการกระพริบ
 *
 * @example
 * ```tsx
 * if (isLoading) return <PageLoading />;
 * if (isLoading) return <PageLoading fullScreen />;
 * if (isLoading) return <PageLoading delay={300} />;
 * ```
 */
export function PageLoading({
  message = "กำลังโหลด...",
  fullScreen = false,
  delay = 200,
}: PageLoadingProps) {
  const [show, setShow] = useState(delay === 0);

  useEffect(() => {
    if (delay === 0) return;
    const timer = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  if (!show) return null;

  const containerClass = fullScreen
    ? "fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background"
    : "flex flex-col items-center justify-center min-h-[70vh] gap-4";

  return (
    <div className={containerClass}>
      <Image
        src="/images/loading.gif"
        alt="Loading"
        width={60}
        height={60}
        unoptimized
        priority
      />
      <p className="text-sm text-muted-foreground animate-pulse">{message}</p>
    </div>
  );
}
