"use client";

import { useState } from "react";

export interface SelectedFlatInfo {
  streetId: number;
  homeNo: string;
  floorNo?: string;
  residentName: string;
  status: "paid" | "hold" | "pending";
  maintenanceAmount: number;
}

interface HomeDetailsDialogProps {
  flat: SelectedFlatInfo | null;
  streetPrefix: string;
  labels: {
    residentName: string;
    maintenanceAmount: string;
    amountLabels: Record<"paid" | "hold" | "pending", string>;
    paymentMode: string;
    paidMessage: string;
    close: string;
    modes: string[];
  };
  onClose: () => void;
}

export function maskName(name?: string | null) {
  if (!name) return "";
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => {
      if (part.length <= 3) return part[0] + "*".repeat(Math.max(part.length - 1, 0));
      return part.slice(0, 2) + "*".repeat(part.length - 3) + part[part.length - 1];
    })
    .join(" ");
}

export function maskPhone(phone?: string | null) {
  const digits = (phone || "9876543210").replace(/\D/g, "");
  if (digits.length < 4) return "******";
  return digits.slice(0, 2) + "*".repeat(Math.max(digits.length - 4, 4)) + digits.slice(-2);
}

export default function HomeDetailsDialog({
  flat,
  streetPrefix,
  labels,
  onClose,
}: HomeDetailsDialogProps) {
  const [paymentMode, setPaymentMode] = useState<string>(labels.modes[0] ?? "UPI");
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [paidSuccess, setPaidSuccess] = useState(false);

  if (!flat) return null;

  const next12Months = Array.from({ length: 12 }, (_, idx) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + idx);
    return (
      d.toLocaleString("en-US", { month: "short" }) +
      " " +
      String(d.getFullYear()).slice(-2)
    );
  });

  const activeMonths =
    selectedMonths.length > 0 ? selectedMonths : [next12Months[0]];
  const totalAmount = flat.maintenanceAmount * activeMonths.length;

  const toggleMonth = (month: string) => {
    setPaidSuccess(false);
    setSelectedMonths((prev) =>
      prev.includes(month) ? prev.filter((m) => m !== month) : [...prev, month]
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="flat-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h3
            id="flat-dialog-title"
            className="text-lg font-bold text-slate-900"
          >
            {streetPrefix} {flat.streetId} • {flat.homeNo}
            {flat.floorNo ? ` (${flat.floorNo})` : ""}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              {labels.residentName}
            </p>
            <p className="mt-0.5 text-base font-semibold text-slate-900">
              {maskName(flat.residentName)}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">
              {labels.amountLabels[flat.status]}
            </p>
            <p
              className={`mt-0.5 text-xl font-bold ${
                flat.status === "pending"
                  ? "text-rose-600"
                  : flat.status === "hold"
                    ? "text-amber-600"
                    : "text-emerald-700"
              }`}
            >
              ₹{totalAmount.toLocaleString("en-IN")}
            </p>
          </div>

          {(flat.status === "paid" ||
            flat.status === "pending" ||
            flat.status === "hold" ||
            flat.status === "advance") && (
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-500">
                Select Month(s)
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {next12Months.map((month) => {
                  const isSelected = activeMonths.includes(month);
                  return (
                    <button
                      key={month}
                      type="button"
                      onClick={() => toggleMonth(month)}
                      className={`cursor-pointer rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-400"
                      }`}
                    >
                      {month}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {paidSuccess ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              Payment of ₹{totalAmount.toLocaleString("en-IN")} (
              {activeMonths.join(", ")}) via {paymentMode} submitted!
            </div>
          ) : (
            <div className="space-y-3">
              {flat.status === "paid" && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                  {labels.paidMessage}
                </div>
              )}
              <div>
                <label
                  htmlFor="payment-mode-select"
                  className="block text-xs font-medium text-slate-500"
                >
                  {labels.paymentMode}
                </label>
                <select
                  id="payment-mode-select"
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                >
                  {labels.modes.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setPaidSuccess(true)}
                className="w-full cursor-pointer rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                Pay ₹{totalAmount.toLocaleString("en-IN")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
