import { Building2 } from "lucide-react";

// ============================================================
// Reusable Logo Cell — img + fallback icon
// Used in: bank-columns, customer-property-columns, property-sub-table
// ============================================================

interface LogoCellProps {
  /** Image URL (null/undefined = fallback) */
  url?: string | null;
  /** Alt text for the image */
  alt?: string;
  /** Size class for the container, default: "w-10 h-10" */
  size?: string;
}

export function LogoCell({ url, alt = "logo", size = "w-10 h-10" }: LogoCellProps) {
  return (
    <div className="flex items-center justify-center">
      {url ? (
        <img
          src={url}
          alt={alt}
          className={`${size} object-contain rounded`}
        />
      ) : (
        <div className={`${size} rounded bg-muted flex items-center justify-center`}>
          <Building2 className="w-4 h-4 text-muted-foreground" />
        </div>
      )}
    </div>
  );
}
