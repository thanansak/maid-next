"use client";

import { useCallback, useMemo, useState } from "react";
import {
  ColumnDef,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  Row,
} from "@tanstack/react-table";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  Search01Icon,
  SlidersHorizontalIcon,
  DragDropVerticalIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getSelectColumn } from "@/components/shared/data-table";
import { toast } from "sonner";

// ============================================================
// Types
// ============================================================

interface SortableDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  loading?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyMessage?: string;
  selectable?: boolean;
  columnToggle?: boolean;
  /** Get unique ID from row for DnD tracking */
  rowId: (row: TData) => string;
  /** Callback to persist new order — receives ordered IDs */
  onReorder: (orderedIds: string[]) => Promise<void>;
}

// ============================================================
// Sortable Row
// ============================================================

function SortableRow<TData>({
  row,
  rowId,
  disabled = false,
}: {
  row: Row<TData>;
  rowId: string;
  disabled?: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: rowId, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableRow
      ref={setNodeRef}
      style={style}
      data-state={row.getIsSelected() && "selected"}
      className={isDragging ? "bg-muted" : ""}
    >
      {/* Drag Handle */}
      <TableCell className="w-10 px-2">
        <button
          type="button"
          className={
            disabled
              ? "cursor-not-allowed rounded p-1 text-muted-foreground/30"
              : "cursor-grab touch-none rounded p-1 text-muted-foreground hover:text-foreground active:cursor-grabbing"
          }
          disabled={disabled}
          {...(disabled ? {} : { ...attributes, ...listeners })}
        >
          <HugeiconsIcon icon={DragDropVerticalIcon} size={16} />
        </button>
      </TableCell>
      {/* Data cells */}
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

// ============================================================
// Component
// ============================================================

export function SortableDataTable<TData, TValue>({
  columns,
  data,
  loading = false,
  searchable = false,
  searchPlaceholder = "ค้นหา...",
  emptyMessage = "ไม่พบข้อมูล",
  selectable = false,
  columnToggle = false,
  rowId,
  onReorder,
}: SortableDataTableProps<TData, TValue>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});

  // Disable DnD when filtering — reordering partial results corrupts sort order
  const isFiltering = globalFilter.length > 0;

  // Prepend select column if selectable
  const allColumns = selectable
    ? [getSelectColumn<TData>() as ColumnDef<TData, TValue>, ...columns]
    : columns;

  const table = useReactTable({
    data,
    columns: allColumns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      globalFilter,
      columnVisibility,
      rowSelection,
    },
  });

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor),
  );

  // Row IDs for SortableContext
  const rowIds = useMemo(
    () => table.getRowModel().rows.map((row) => rowId(row.original)),
    [table, rowId],
  );

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      if (isFiltering) return;
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const oldIndex = rowIds.indexOf(active.id as string);
      const newIndex = rowIds.indexOf(over.id as string);
      if (oldIndex === -1 || newIndex === -1) return;

      const newOrder = arrayMove(rowIds, oldIndex, newIndex);
      await onReorder(newOrder);
    },
    [rowIds, onReorder, isFiltering],
  );

  // Total columns = user columns + 1 drag handle
  const totalColumns = allColumns.length + 1;

  return (
    <div className="space-y-4">
      {/* ── Toolbar ── */}
      {(searchable || columnToggle) && (
        <div className="flex items-center gap-2">
          {/* Column Toggle */}
          {columnToggle && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <HugeiconsIcon
                    icon={SlidersHorizontalIcon}
                    size={16}
                    strokeWidth={2}
                  />
                  แสดงคอลัมน์
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Search */}
          {searchable && (
            <InputGroup className="ml-auto w-70">
              <InputGroupAddon align="inline-start">
                <HugeiconsIcon icon={Search01Icon} strokeWidth={2} />
              </InputGroupAddon>
              <InputGroupInput
                placeholder={searchPlaceholder}
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
              />
            </InputGroup>
          )}
        </div>
      )}

      {/* ── Table ── */}
      <div className="overflow-hidden rounded-xl border">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
          modifiers={[restrictToVerticalAxis]}
        >
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {/* Drag handle header */}
                  <TableHead className="w-10 px-2" />
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      style={{
                        width: (
                          header.column.columnDef.meta as Record<string, string>
                        )?.width,
                      }}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                <SortableContext
                  items={rowIds}
                  strategy={verticalListSortingStrategy}
                >
                  {table.getRowModel().rows.map((row) => (
                    <SortableRow
                      key={rowId(row.original)}
                      row={row}
                      rowId={rowId(row.original)}
                      disabled={isFiltering}
                    />
                  ))}
                </SortableContext>
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={totalColumns}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {loading ? "กำลังโหลด..." : emptyMessage}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>

      {/* ── Footer (selection info) ── */}
      {selectable && (
        <div className="flex items-center">
          <p className="text-sm text-muted-foreground">
            {`เลือก ${table.getFilteredSelectedRowModel().rows.length} จาก ${table.getFilteredRowModel().rows.length} รายการ`}
          </p>
        </div>
      )}
    </div>
  );
}
