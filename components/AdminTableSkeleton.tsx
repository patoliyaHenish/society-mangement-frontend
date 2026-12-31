"use client";

interface AdminTableSkeletonProps {
  columns: number;
  rows?: number;
  hasActions?: boolean;
}

export default function AdminTableSkeleton({
  columns,
  rows = 5,
  hasActions = false,
}: AdminTableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <tr key={`skeleton-row-${rowIdx}`} className="animate-pulse">
          {Array.from({ length: columns }).map((_, colIdx) => (
            <td key={`skeleton-cell-${rowIdx}-${colIdx}`} className="px-4 py-3.5">
              <div
                className={`h-4 rounded bg-slate-200 ${
                  colIdx === 0
                    ? "w-8"
                    : colIdx % 3 === 0
                      ? "w-24"
                      : colIdx % 2 === 0
                        ? "w-32"
                        : "w-20"
                }`}
              />
            </td>
          ))}
          {hasActions && (
            <td className="px-4 py-3.5">
              <div className="flex items-center justify-end gap-1.5">
                <div className="h-7 w-14 rounded-md bg-slate-200" />
                <div className="h-7 w-14 rounded-md bg-slate-200" />
              </div>
            </td>
          )}
        </tr>
      ))}
    </>
  );
}
