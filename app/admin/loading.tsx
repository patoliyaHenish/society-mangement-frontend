import AdminTableSkeleton from "@/components/AdminTableSkeleton";

export default function AdminLoading() {
  return (
    <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 animate-pulse rounded-full bg-slate-200" />
          <div className="h-7 w-40 animate-pulse rounded-md bg-slate-200" />
        </div>
        <div className="h-9 w-28 animate-pulse rounded-md bg-slate-200" />
      </div>

      <div className="mb-4 h-12 animate-pulse rounded-xl border border-slate-200 bg-white" />

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-slate-100">
              <AdminTableSkeleton columns={6} rows={6} hasActions />
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
