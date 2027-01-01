"use client";

const DELAYS = [0, 0.12, 0.24, 0.12, 0.24, 0.36, 0.24, 0.36, 0.48];

export default function AdminLayoutLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
      <div className="flex flex-col items-center gap-4">
        <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
          {DELAYS.map((delay, idx) => (
            <span
              key={idx}
              className="h-3 w-3 rounded-[4px] bg-emerald-600 animate-[gridWave_1.2s_ease-in-out_infinite]"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </div>

        <p className="text-sm font-semibold tracking-wide text-slate-700">
          Society<span className="text-emerald-600">360</span>
        </p>
      </div>

      <style>{`
        @keyframes gridWave {
          0%, 100% {
            transform: scale(0.75);
            opacity: 0.25;
          }
          50% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
