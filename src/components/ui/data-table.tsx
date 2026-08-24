import * as React from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type SortDirection = "asc" | "desc" | null;

export interface ColumnDef<T> {
  key: keyof T | string;
  header: string;
  /** Custom cell renderer */
  cell?: (row: T, rowIndex: number) => React.ReactNode;
  /** Column width class e.g. "w-32" */
  width?: string;
  sortable?: boolean;
  align?: "left" | "center" | "right";
  /** sr-only label for screen readers */
  srLabel?: string;
}

export interface DataTableProps<T extends object = any> {
  columns: ColumnDef<T>[];
  data: T[];
  keyField: keyof T;
  caption?: string;
  /** Enable row-level pagination */
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    onPageChange: (page: number) => void;
  };
  /** Controlled sort */
  sort?: {
    key: string;
    direction: SortDirection;
    onSort: (key: string, direction: SortDirection) => void;
  };
  onRowClick?: (row: T) => void;
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
  stickyHeader?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// DataTable
// ─────────────────────────────────────────────────────────────────────────────

function DataTable<T extends object = any>({
  columns, data, keyField, caption,
  pagination, sort, onRowClick,
  isLoading, emptyMessage = "No data available",
  className, stickyHeader,
}: DataTableProps<T>) {

  function handleSort(key: string) {
    if (!sort) return;
    const next: SortDirection =
      sort.key !== key     ? "asc"  :
      sort.direction === "asc" ? "desc" :
      null;
    sort.onSort(key, next);
  }

  const SortIcon = ({ colKey }: { colKey: string }) => {
    if (!sort || sort.key !== colKey) return <ArrowUpDown className="h-3 w-3 opacity-40" aria-hidden="true" />;
    if (sort.direction === "asc")  return <ArrowUp   className="h-3 w-3 text-primary" aria-hidden="true" />;
    if (sort.direction === "desc") return <ArrowDown className="h-3 w-3 text-primary" aria-hidden="true" />;
    return <ArrowUpDown className="h-3 w-3 opacity-40" aria-hidden="true" />;
  };

  return (
    <div className={cn("flex flex-col gap-0 overflow-hidden rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 backdrop-blur-md shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.12)] text-black", className)}>
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm select-none" role="grid" aria-label={caption}>
          {caption && <caption className="sr-only">{caption}</caption>}

          <thead className={cn(stickyHeader && "sticky top-0 z-10")}>
            <tr className="border-b border-black/25 bg-black/15 backdrop-blur-md">
              {columns.map((col) => (
                <th
                  key={String(col.key)}
                  scope="col"
                  className={cn(
                    "px-4 py-3 text-left text-[10.5px] font-black uppercase tracking-wider text-black",
                    col.align === "center" && "text-center",
                    col.align === "right"  && "text-right",
                    col.width,
                  )}
                  aria-sort={
                    sort?.key === String(col.key)
                      ? sort.direction === "asc" ? "ascending" : "descending"
                      : col.sortable ? "none" : undefined
                  }
                >
                  {col.sortable ? (
                    <button
                      onClick={() => handleSort(String(col.key))}
                      className={cn(
                        "inline-flex items-center gap-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black",
                        "hover:text-black transition-colors font-black cursor-pointer",
                      )}
                      aria-label={`Sort by ${col.header}`}
                    >
                      {col.header}
                      <SortIcon colKey={String(col.key)} />
                    </button>
                  ) : (
                    <>
                      {col.header}
                      {col.srLabel && <span className="sr-only">{col.srLabel}</span>}
                    </>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="border-b border-black/15">
                  {columns.map((col) => (
                    <td key={String(col.key)} className="px-4 py-3">
                      <div className="h-4 rounded bg-black/10 animate-pulse" style={{ width: `${60 + (i * 7) % 30}%` }} />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-sm font-black text-black">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => (
                <tr
                  key={String(row[keyField])}
                  onClick={() => onRowClick?.(row)}
                  onKeyDown={(e) => { if (onRowClick && (e.key === "Enter" || e.key === " ")) onRowClick(row); }}
                  tabIndex={onRowClick ? 0 : undefined}
                  role={onRowClick ? "button" : "row"}
                  aria-label={onRowClick ? `View row ${rowIdx + 1}` : undefined}
                  className={cn(
                    "border-b border-black/15 transition-colors duration-150",
                    "last:border-b-0",
                    onRowClick && "cursor-pointer hover:bg-black/8 focus-visible:outline-none focus-visible:bg-black/10",
                    !onRowClick && "hover:bg-black/8",
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={String(col.key)}
                      className={cn(
                        "px-4 py-3 text-sm text-black font-semibold",
                        col.align === "center" && "text-center",
                        col.align === "right"  && "text-right",
                        col.width,
                      )}
                    >
                      {col.cell
                        ? col.cell(row, rowIdx)
                        : String((row as any)[col.key] ?? "—")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && (
        <div className="flex items-center justify-between border-t border-black/20 bg-black/8 px-4 py-3">
          <p className="text-xs text-black font-bold">
            Showing <span className="font-black text-black">{(pagination.page - 1) * pagination.pageSize + 1}</span>–
            <span className="font-black text-black">{Math.min(pagination.page * pagination.pageSize, pagination.total)}</span>
            {" "}of <span className="font-black text-black">{pagination.total}</span>
          </p>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => pagination.onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              aria-label="Previous page"
              className="text-black hover:bg-black/10"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="min-w-[3.5rem] text-center text-xs font-black text-black bg-black/12 px-2 py-0.5 rounded-md border border-black/25 shadow-inner">
              {pagination.page} / {Math.ceil(pagination.total / pagination.pageSize)}
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => pagination.onPageChange(pagination.page + 1)}
              disabled={pagination.page >= Math.ceil(pagination.total / pagination.pageSize)}
              aria-label="Next page"
              className="text-black hover:bg-black/10"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export { DataTable };