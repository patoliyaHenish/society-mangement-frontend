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
    paymentMode: string;
    paidMessage: string;
    close: string;
    modes: string[];
  };
  onClose: () => void;
}

function maskName(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => {
      if (part.length <= 2) return part[0] + "*".repeat(Math.max(part.length - 1, 0));
      return part[0] + "*".repeat(part.length - 2) + part[part.length - 1];
    })
    .join(" ");
}

export default function HomeDetailsDialog({
  flat,
  streetPrefix,
  labels,
  onClose,
}: HomeDetailsDialogProps) {
  const [paymentMode, setPaymentMode] = useState<string>(labels.modes[0] ?? "UPI");

  if (!flat) return null;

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

          {flat.status === "paid" ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
              {labels.paidMessage}
            </div>
          ) : (
            <>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {labels.maintenanceAmount}
                </p>
                <p className="mt-0.5 text-xl font-bold text-emerald-700">
                  ₹{flat.maintenanceAmount.toLocaleString("en-IN")}
                </p>
              </div>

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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
