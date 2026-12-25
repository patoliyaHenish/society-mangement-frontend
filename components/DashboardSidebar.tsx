"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAppDispatch } from "@/store/hooks";
import { authApi, useLogoutMutation } from "@/store/api/auth.api";

type Lang = "en" | "hi" | "gu";

const sidebarTranslations: Record<
  Lang,
  {
    dashboard: string;
    societies: string;
    societyStructure: string;
    properties: string;
    residents: string;
    permissions: string;
    account: string;
    logout: string;
    loggingOut: string;
  }
> = {
  en: {
    dashboard: "Dashboard",
    societies: "Societies",
    societyStructure: "Society Structure",
    properties: "Properties",
    residents: "Residents",
    permissions: "Permissions",
    account: "Account",
    logout: "Logout",
    loggingOut: "Logging out...",
  },
  hi: {
    dashboard: "डैशबोर्ड",
    societies: "सोसायटियाँ",
    societyStructure: "सोसायटी संरचना",
    properties: "संपत्तियां",
    residents: "निवासी",
    permissions: "अनुमतियाँ",
    account: "खाता",
    logout: "लॉगआउट",
    loggingOut: "लॉगआउट हो रहा है...",
  },
  gu: {
    dashboard: "ડેશબોર્ડ",
    societies: "સોસાયટીઓ",
    societyStructure: "સોસાયટી માળખું",
    properties: "મિલકતો",
    residents: "રહેવાસીઓ",
    permissions: "પરવાનગીઓ",
    account: "ખાતું",
    logout: "લોગઆઉટ",
    loggingOut: "લોગઆઉટ થઈ રહ્યું છે...",
  },
};

interface DashboardSidebarProps {
  role?: string | null;
  permissions?: string[];
  lang?: Lang;
  open?: boolean;
  collapsed?: boolean;
  onClose?: () => void;
  onToggleCollapse?: () => void;
}

const navItems = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  },
  {
    label: "Societies",
    href: "/admin/societies",
    icon: "M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4",
  },
  {
    label: "Society Structure",
    href: "/admin/society-structure",
    icon: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
  },
  {
    label: "Property",
    href: "/admin/property",
    icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  },
  {
    label: "Residents",
    href: "/admin/residents",
    icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  },
  {
    label: "Permissions",
    href: "/admin/permissions",
    icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  },
];

export default function DashboardSidebar({
  role,
  permissions = [],
  lang = "en",
  open = true,
  collapsed = false,
  onClose,
  onToggleCollapse,
}: DashboardSidebarProps) {
  const t = sidebarTranslations[lang];
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      await logout().unwrap();
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
      dispatch(authApi.util.resetApiState());
      toast.success("Logged out successfully");
      window.location.href = "/login";
    } catch {
      toast.error("Failed to logout");
    }
  };

  return (
    <>
      {open && onClose && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/50 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-56 flex-col bg-slate-900 text-slate-200 transition-all duration-200 sm:w-64 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:w-20" : "md:w-64"}`}
      >
        <div
          className={`flex items-center border-b border-slate-800 py-4 ${
            collapsed ? "justify-between px-4 md:justify-center md:px-2" : "justify-between px-4"
          }`}
        >
          <div className={`flex items-center gap-3 ${collapsed ? "md:hidden" : ""}`}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-xs font-bold text-white">
              S360
            </span>
            <div>
              <p className="text-sm font-bold text-white">Society360</p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {role || "Member"}
              </p>
    
        </div>
  
        </div>

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Toggle sidebar"
              className="hidden cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white md:inline-flex"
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
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          )}

        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <nav className="space-y-1">
            {navItems
              .filter(
                (item) =>
                  (item.href !== "/admin/permissions" ||
                    permissions.includes("permissions.view")) &&
                  (item.href !== "/admin/societies" ||
                    permissions.includes("societies.view")) &&
                  (item.href !== "/admin/society-structure" ||
                    permissions.includes("society_structure.view")) &&
                  (item.href !== "/admin/property" ||
                    permissions.includes("society_property.view")) &&
                  (item.href !== "/admin/residents" ||
                    permissions.includes("resident.view"))
              )
              .map((item) => {
              const isActive = pathname === item.href;
              const label =
                item.href === "/admin/dashboard"
                  ? t.dashboard
                  : item.href === "/admin/societies"
                    ? t.societies
                    : item.href === "/admin/society-structure"
                      ? t.societyStructure
                      : item.href === "/admin/property"
                        ? t.properties
                        : item.href === "/admin/residents"
                          ? t.residents
                          : t.permissions;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  title={collapsed ? label : undefined}
                  className={`flex items-center gap-3 rounded-md px-3.5 py-3 text-sm font-medium transition-colors ${
                    collapsed ? "md:justify-center" : ""
                  } ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d={item.icon}
                    />
                  </svg>
                  <span className={collapsed ? "md:hidden" : ""}>{label}</span>
                </Link>
              );
            })}
          </nav>

        </div>

        <div className="border-t border-slate-800 px-3 py-4">
          {!collapsed && (
            <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {t.account}
            </p>
          )}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title={collapsed ? t.logout : undefined}
            className={`mt-2 flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-400 transition-colors hover:bg-slate-800 hover:text-rose-300 disabled:opacity-60 ${
              collapsed ? "md:justify-center" : ""
            }`}
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span className={collapsed ? "md:hidden" : ""}>
              {isLoggingOut ? t.loggingOut : t.logout}
            </span>
          </button>

        </div>
      </aside>
    </>
  );
}
