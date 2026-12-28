"use client";

import React, { useEffect } from "react";
import AnimatedModal from "@/components/AnimatedModal";
import { useLanguage } from "@/components/LanguageContext";

export interface AdminTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right" | "center";
  render: (item: T, index: number) => React.ReactNode;
}

interface AdminPageLayoutProps<T> {
  title: string;
  totalCount: number;
  addButtonLabel?: string;
  onAddClick?: () => void;
  canCreate?: boolean;

  // Filters
  filtersTitle?: string;
  activeFilterCount?: number;
  filterOpen?: boolean;
  onToggleFilter?: () => void;
  onApplyFilters?: (e: React.FormEvent) => void;
  onClearFilters?: () => void;
  applyLabel?: string;
  clearLabel?: string;
  filterContent?: React.ReactNode;
  filterActions?: React.ReactNode;

  // Table
  columns: AdminTableColumn<T>[];
  data: T[];
  rowKey: (item: T) => string | number;
  isLoading?: boolean;
  loadingText?: string;
  emptyText?: string;
  actionsHeader?: string;
  renderActions?: (item: T) => React.ReactNode;

  // Pagination
  page: number;
  limit: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  onLimitChange: (nextLimit: number) => void;
  rowsPerPageLabel?: string;
  pageLabel?: string;
  ofLabel?: string;
  previousLabel?: string;
  nextLabel?: string;

  // Modals
  formModalOpen?: boolean;
  onCloseFormModal?: () => void;
  formModalTitle?: string;
  formModalMaxWidth?: string;
  formModalContent?: React.ReactNode;

  viewModalOpen?: boolean;
  onCloseViewModal?: () => void;
  viewModalTitle?: string;
  viewModalMaxWidth?: string;
  viewModalContent?: React.ReactNode;

  deleteModalOpen?: boolean;
  onCloseDeleteModal?: () => void;
  deleteModalTitle?: string;
  deleteModalMessage?: React.ReactNode;
  onConfirmDelete?: () => void;
  isDeleting?: boolean;
  cancelLabel?: string;
  deleteLabel?: string;
  deletingLabel?: string;
}

export default function AdminPageLayout<T>({
  title,
  totalCount,
  addButtonLabel,
  onAddClick,
  canCreate = true,
  filtersTitle = "Filters",
  activeFilterCount = 0,
  filterOpen = false,
  onToggleFilter,
  onApplyFilters,
  onClearFilters,
  applyLabel = "Apply",
  clearLabel = "Clear",
  filterContent,
  filterActions,
  columns,
  data,
  rowKey,
  isLoading = false,
  loadingText = "Loading...",
  emptyText = "No records found.",
  actionsHeader = "Actions",
  renderActions,
  page,
  limit,
  totalPages,
  onPageChange,
  onLimitChange,
  rowsPerPageLabel = "Rows per page:",
  pageLabel = "Page",
  ofLabel = "of",
  previousLabel = "Previous",
  nextLabel = "Next",
  formModalOpen = false,
  onCloseFormModal,
  formModalTitle,
  formModalMaxWidth = "max-w-2xl",
  formModalContent,
  viewModalOpen = false,
  onCloseViewModal,
  viewModalTitle,
  viewModalMaxWidth = "max-w-lg",
  viewModalContent,
  deleteModalOpen = false,
  onCloseDeleteModal,
  deleteModalTitle = "Confirm Delete",
  deleteModalMessage,
  onConfirmDelete,
  isDeleting = false,
  cancelLabel = "Cancel",
  deleteLabel = "Delete",
  deletingLabel = "Deleting...",
}: AdminPageLayoutProps<T>) {
  const { lang } = useLanguage();

  useEffect(() => {
    if (!title) return;
    document.title = title;
    const timer = setTimeout(() => {
      document.title = title;
    }, 500);
    return () => clearTimeout(timer);
  }, [title]);
  const localizedRowsPerPage =
    rowsPerPageLabel !== "Rows per page:"
      ? rowsPerPageLabel
      : lang === "hi"
        ? "प्रति पृष्ठ पंक्तियाँ:"
        : lang === "gu"
          ? "દરેક પેજ પર હરોળ:"
          : "Rows per page:";
  const localizedPage =
    pageLabel !== "Page"
      ? pageLabel
      : lang === "hi"
        ? "पृष्ठ"
        : lang === "gu"
          ? "પેજ"
          : "Page";
  const localizedOf =
    ofLabel !== "of"
      ? ofLabel
      : lang === "hi"
        ? "का"
        : lang === "gu"
          ? "માંથી"
          : "of";
  const localizedPrevious =
    previousLabel !== "Previous"
      ? previousLabel
      : lang === "hi"
        ? "पिछला"
        : lang === "gu"
          ? "પાછળ"
          : "Previous";
  const localizedNext =
    nextLabel !== "Next"
      ? nextLabel
      : lang === "hi"
        ? "अगला"
        : lang === "gu"
          ? "આગળ"
          : "Next";

  const localizedFiltersTitle =
    filtersTitle !== "Filters"
      ? filtersTitle
      : lang === "hi"
        ? "फ़िल्टर"
        : lang === "gu"
          ? "ફિલ્ટર્સ"
          : "Filters";
  const localizedClearLabel =
    clearLabel !== "Clear"
      ? clearLabel
      : lang === "hi"
        ? "साफ़ करें"
        : lang === "gu"
          ? "સાફ કરો"
          : "Clear";
  const localizedApplyLabel =
    applyLabel !== "Apply"
      ? applyLabel
      : lang === "hi"
        ? "फ़िल्टर लागू करें"
        : lang === "gu"
          ? "ફિલ્ટર લાગુ કરો"
          : "Apply Filters";

  return (
    <div className="space-y-4 px-4 py-3 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-emerald-100 px-2 text-xs font-bold text-emerald-800">
            {totalCount}
          </span>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            {title}
          </h1>
        </div>
        {canCreate && addButtonLabel && onAddClick && (
          <button
            type="button"
            onClick={onAddClick}
            className="cursor-pointer rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            <span className="sm:hidden">
              {lang === "hi" ? "+ जोड़ें" : lang === "gu" ? "+ ઉમેરો" : "+ Add"}
            </span>
            <span className="hidden sm:inline">{addButtonLabel}</span>
          </button>
        )}
      </div>

      {/* Collapsible Filters */}
      {filterContent && onToggleFilter && (
        <div className="rounded-md border border-slate-200 bg-white shadow-xs">
          <button
            type="button"
            onClick={onToggleFilter}
            className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <span className="flex items-center gap-2">
              <svg
                className="h-4 w-4 text-slate-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                />
              </svg>
              {localizedFiltersTitle}
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[11px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </span>
            <svg
              className={`h-4 w-4 text-slate-400 transition-transform ${filterOpen ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {filterOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onApplyFilters?.(e);
              }}
              className="border-t border-slate-100 p-4"
            >
              {filterContent}
              <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                {filterActions}
                {onClearFilters && (
                  <button
                    type="button"
                    onClick={onClearFilters}
                    className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {localizedClearLabel}
                  </button>
                )}
                <button
                  type="submit"
                  className="cursor-pointer rounded-md bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  {localizedApplyLabel}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-4 py-3 ${col.align === "right"
                      ? "text-right"
                      : col.align === "center"
                        ? "text-center"
                        : "text-left"
                      }`}
                  >
                    {col.header}
                  </th>
                ))}
                {renderActions && (
                  <th className="px-4 py-3 text-right">{actionsHeader}</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={columns.length + (renderActions ? 1 : 0)}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    {loadingText}
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length + (renderActions ? 1 : 0)}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    {emptyText}
                  </td>
                </tr>
              ) : (
                data.map((item, index) => (
                  <tr
                    key={rowKey(item)}
                    className="transition-colors hover:bg-slate-50"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`px-4 py-3 ${col.align === "right"
                          ? "text-right"
                          : col.align === "center"
                            ? "text-center"
                            : "text-left"
                          }`}
                      >
                        {col.render(item, index)}
                      </td>
                    ))}
                    {renderActions && (
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {renderActions(item)}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-xs">
        <div className="flex items-center gap-2">
          <span>{localizedRowsPerPage}</span>
          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-500"
          >
            {[5, 10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <span>
            {localizedPage} {page} {localizedOf} {totalPages}
          </span>
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {localizedPrevious}
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            className="cursor-pointer rounded-md border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {localizedNext}
          </button>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {formModalContent && (
        <AnimatedModal
          open={formModalOpen}
          onClose={onCloseFormModal}
          maxWidthClass={formModalMaxWidth}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-300 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {formModalTitle}
              </h2>
              <button
                type="button"
                onClick={onCloseFormModal}
                className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            {formModalContent}
          </div>
        </AnimatedModal>
      )}

      {/* View Modal */}
      {viewModalContent && (
        <AnimatedModal
          open={viewModalOpen}
          onClose={onCloseViewModal}
          maxWidthClass={viewModalMaxWidth}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-300 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {viewModalTitle}
              </h2>
              <button
                type="button"
                onClick={onCloseViewModal}
                className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            {viewModalContent}
          </div>
        </AnimatedModal>
      )}

      {/* Delete Confirmation Modal */}
      {onConfirmDelete && (
        <AnimatedModal
          open={deleteModalOpen}
          onClose={onCloseDeleteModal}
          maxWidthClass="max-w-md"
        >
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              {deleteModalTitle}
            </h2>
            <div className="text-sm text-slate-600">{deleteModalMessage}</div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onCloseDeleteModal}
                className="cursor-pointer rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={onConfirmDelete}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                {isDeleting ? deletingLabel : deleteLabel}
              </button>
            </div>
          </div>
        </AnimatedModal>
      )}
    </div>
  );
}
