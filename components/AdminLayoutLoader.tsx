"use client";

export default function AdminLayoutLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
      <div className="relative flex h-20 w-20 items-center justify-center">
        {/* Outer rotating ring */}
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
        {/* Middle counter-rotating ring */}
        <div
          className="absolute inset-2.5 animate-spin rounded-full border-4 border-teal-100 border-b-teal-500"
          style={{ animationDirection: "reverse", animationDuration: "0.9s" }}
        />
        {/* Pulsing inner core */}
        <div className="h-4 w-4 animate-ping rounded-full bg-emerald-500/60" />
        <div className="absolute h-3.5 w-3.5 rounded-full bg-emerald-600 shadow-xs" />
      </div>
    </div>
  );
}
