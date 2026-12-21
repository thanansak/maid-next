// ============================================================
// Types
// ============================================================

interface PageHeaderProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

// ============================================================
// Component
// ============================================================

/**
 * Shared page header — consistent title + description + optional action slot.
 *
 * @example
 * ```tsx
 * <PageHeader title="นัดหมาย" description="จัดการนัดหมาย">
 *   <Button>+ สร้างนัด</Button>
 * </PageHeader>
 * ```
 */
export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className={children ? "flex items-center justify-between" : undefined}>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}
