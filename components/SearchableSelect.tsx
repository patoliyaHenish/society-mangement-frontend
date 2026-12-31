"use client";

import { useEffect, useRef, useState } from "react";

interface Option {
  label: string;
  value: string;
}

interface SearchableSelectProps {
  value: string;
  options: Option[];
  selectedLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  searchable?: boolean;
  menuPlacement?: "bottom" | "top";
  openUpwards?: boolean;
  onChange: (value: string) => void;
  onSearchChange?: (search: string) => void;
}

export default function SearchableSelect({
  value,
  options,
  selectedLabel: selectedLabelProp,
  placeholder = "Select...",
  disabled = false,
  searchable = true,
  menuPlacement = "bottom",
  openUpwards = false,
  onChange,
  onSearchChange,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedLabelCache, setSelectedLabelCache] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const onSearchChangeRef = useRef(onSearchChange);
  useEffect(() => {
    onSearchChangeRef.current = onSearchChange;
  }, [onSearchChange]);

  useEffect(() => {
    if (!onSearchChangeRef.current) return;
    const timer = setTimeout(() => {
      onSearchChangeRef.current?.(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const matchedOption = options.find(
    (opt) => String(opt.value) === String(value)
  );
  useEffect(() => {
    if (!value) {
      setSelectedLabelCache("");
    } else if (matchedOption?.label) {
      setSelectedLabelCache(matchedOption.label);
    }
  }, [value, matchedOption?.label]);

  const selectedLabel =
    matchedOption?.label ||
    (value ? selectedLabelCache || selectedLabelProp || "" : "");
  const filtered = onSearchChange
    ? options
    : options.filter((opt) =>
        opt.label.toLowerCase().includes(search.trim().toLowerCase())
      );

  return (
    <div ref={containerRef} className="relative mt-1">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className="flex w-full cursor-pointer items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className={selectedLabel ? "text-slate-900" : "text-slate-400"}>
          {selectedLabel || placeholder}
        </span>
        <svg
          aria-hidden="true"
          className={`h-4 w-4 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {open && (
        <div
          className={`absolute z-30 w-full overflow-hidden rounded-md border border-slate-200 bg-white shadow-lg ${
            openUpwards || menuPlacement === "top" ? "bottom-full mb-1" : "mt-1"
          }`}
        >
          {searchable && (
            <div className="border-b border-slate-100 p-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                autoFocus
                className="w-full rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
          )}
          <ul className="max-h-40 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs text-slate-400">
                No results found
              </li>
            ) : (
              filtered.map((opt) => (
                <li key={opt.value}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSelectedLabelCache(opt.label);
                      onChange(opt.value);
                      setOpen(false);
                      setSearch("");
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between px-3 py-1.5 text-left text-sm hover:bg-emerald-50 ${
                      String(value) === String(opt.value)
                        ? "bg-emerald-50 font-semibold text-emerald-700"
                        : "text-slate-700"
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
