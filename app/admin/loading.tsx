export default function AdminLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-4 border-emerald-100" />
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-emerald-600" />
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-slate-700">Loading Society360...</p>
        <p className="mt-0.5 text-xs text-slate-400">Please wait a moment</p>
      </div>
    </div>
  );
}
