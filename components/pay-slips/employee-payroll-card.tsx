"use client";

import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

// ============================================================
// Types
// ============================================================

interface EmployeePayrollCardProps {
  readonly id: string;
  readonly code?: string | null;
  readonly firstName: string;
  readonly lastName: string;
  readonly avatarUrl?: string | null;
  readonly position?: string | null;
  readonly workLocation?: string | null;
}

// ============================================================
// Component
// ============================================================

export function EmployeePayrollCard({
  id,
  code,
  firstName,
  lastName,
  avatarUrl,
  position,
  workLocation,
}: EmployeePayrollCardProps) {
  const router = useRouter();

  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();

  return (
    <button
      type="button"
      onClick={() => router.push(`/pay-slips/${id}`)}
      className="group relative flex flex-col items-center gap-3 rounded-xl border bg-card p-5 text-left shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/40 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Avatar */}
      <Avatar className="h-16 w-16 ring-2 ring-background shadow-sm transition-transform group-hover:scale-105">
        <AvatarImage src={avatarUrl ?? undefined} alt={`${firstName} ${lastName}`} />
        <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
          {initials}
        </AvatarFallback>
      </Avatar>

      {/* Name */}
      <div className="text-center">
        <p className="font-semibold text-sm leading-tight group-hover:text-primary transition-colors">
          {firstName} {lastName}
        </p>
        {code && (
          <Badge variant="secondary" className="mt-1 text-[10px] px-1.5 py-0">
            {code}
          </Badge>
        )}
      </div>

      {/* Position & Location */}
      <div className="flex flex-col items-center gap-0.5 text-xs text-muted-foreground">
        {position && <span>{position}</span>}
        {workLocation && (
          <span className="flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            {workLocation}
          </span>
        )}
      </div>

      {/* Hover indicator */}
      <div className="absolute inset-x-0 bottom-0 h-0.5 rounded-b-xl bg-primary/0 transition-all group-hover:bg-primary/60" />
    </button>
  );
}
