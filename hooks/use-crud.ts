"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { CrudService } from "@/lib/create-service";

// ============================================================
// Types
// ============================================================

interface UseCrudOptions<TData, TFormData> {
  service: CrudService<TData, TFormData>;
}

interface UseCrudReturn<TData, TFormData> {
  /** All fetched items */
  items: TData[];
  /** Set items directly (for optimistic updates) */
  setItems: (items: TData[]) => void;
  /** Loading state */
  isLoading: boolean;

  /** Re-fetch items from API */
  refresh: () => void;

  /** Form dialog open state */
  dialogOpen: boolean;
  setDialogOpen: (open: boolean) => void;

  /** Currently editing item (null = create mode) */
  editing: TData | null;

  /** Open create dialog */
  handleCreate: () => void;
  /** Open edit dialog */
  handleEdit: (item: TData) => void;
  /** Handle form submit (create or update) */
  handleSubmit: (data: TFormData) => Promise<TData | void>;

  /** Delete target for confirm dialog */
  deleteTarget: TData | null;
  /** Show delete confirm dialog */
  handleDeleteClick: (item: TData) => void;
  /** Clear delete target (close confirm dialog) */
  clearDeleteTarget: () => void;
  /** Execute delete */
  handleDeleteConfirm: () => Promise<void>;

  /** Reorder items (optimistic update + API persist) */
  handleSort: (orderedIds: (number | string)[]) => Promise<void>;

  /** Toggle publish status (optimistic update + API persist) */
  handlePublish: (item: TData) => Promise<void>;
}

// ============================================================
// Hook
// ============================================================

export function useCrud<
  TData extends {
    id: number | string;
    name?: string;
    title?: string;
    publish?: boolean;
  },
  TFormData,
>({
  service,
}: UseCrudOptions<TData, TFormData>): UseCrudReturn<TData, TFormData> {
  const [items, setItems] = useState<TData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<TData | null>(null);

  // Delete confirm state
  const [deleteTarget, setDeleteTarget] = useState<TData | null>(null);

  // ── Fetch ──

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data } = await service.getAll();
      setItems(data);
    } finally {
      setIsLoading(false);
    }
  }, [service]);

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const { data } = await service.getAll();
        if (!ignore) {
          setItems(data);
          setIsLoading(false);
        }
      } catch {
        if (!ignore) setIsLoading(false);
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [service]);

  // ── Handlers ──

  const handleCreate = useCallback(() => {
    setEditing(null);
    setDialogOpen(true);
  }, []);

  const handleEdit = useCallback((item: TData) => {
    setEditing(item);
    setDialogOpen(true);
  }, []);

  const handleDeleteClick = useCallback((item: TData) => {
    setDeleteTarget(item);
  }, []);

  const clearDeleteTarget = useCallback(() => {
    setDeleteTarget(null);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;

    const label = deleteTarget.name ?? deleteTarget.title ?? "รายการ";
    try {
      await service.delete(deleteTarget.id);
      toast.success(`ลบ "${label}" สำเร็จ`);
      refresh();
    } catch {
      toast.error("ลบไม่สำเร็จ กรุณาลองอีกครั้ง");
    } finally {
      setDeleteTarget(null);
    }
  }, [deleteTarget, service, refresh]);

  const handleSubmit = useCallback(
    async (data: TFormData): Promise<TData | void> => {
      let result: TData;
      if (editing) {
        const { data: updated } = await service.update(editing.id, data);
        result = updated;
      } else {
        const { data: created } = await service.create(data);
        result = created;
      }
      refresh();
      return result;
    },
    [editing, service, refresh],
  );

  const handleSort = useCallback(
    async (orderedIds: (number | string)[]) => {
      // Optimistic update — reorder local state immediately (no flicker)
      setItems((prev) =>
        [...prev].sort(
          (a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id),
        ),
      );
      // Persist in background
      try {
        await service.sort(orderedIds);
        toast.success("บันทึกลำดับสำเร็จ");
      } catch {
        toast.error("บันทึกลำดับไม่สำเร็จ");
        refresh(); // rollback on error
      }
    },
    [service, refresh],
  );

  const handlePublish = useCallback(
    async (item: TData) => {
      // Optimistic update
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, publish: !i.publish } : i,
        ),
      );
      try {
        await service.publish(item.id);
        toast.success("บันทึกสำเร็จ");
      } catch {
        toast.error("เปลี่ยนสถานะไม่สำเร็จ");
        refresh();
      }
    },
    [service, refresh],
  );

  return {
    items,
    setItems,
    isLoading,
    refresh,
    dialogOpen,
    setDialogOpen,
    editing,
    handleCreate,
    handleEdit,
    handleSubmit,
    deleteTarget,
    handleDeleteClick,
    clearDeleteTarget,
    handleDeleteConfirm,
    handleSort,
    handlePublish,
  };
}
