"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardSidebar from "@/components/DashboardSidebar";
import AdminNavbar from "@/components/AdminNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageContext";
import { useGetProfileQuery } from "@/store/api/auth.api";

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { lang, setLang } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("admin_sidebar_collapsed");
    if (saved === "true") {
      setSidebarCollapsed(true);
    } else if (saved === "false") {
      setSidebarCollapsed(false);
    }
  }, []);
  const { data, isLoading, isError } = useGetProfileQuery();
  const user = data?.user;

  useEffect(() => {
    if (!isLoading && (isError || !user)) {
      router.replace("/login");
    }
  }, [isLoading, isError, user, router]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <DashboardSidebar
        role={user.role}
        permissions={user.permissions}
        lang={lang}
        open={sidebarOpen}
        collapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={() =>
          setSidebarCollapsed((prev) => {
            const next = !prev;
            localStorage.setItem("admin_sidebar_collapsed", String(next));
            return next;
          })
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminNavbar
          user={user}
          lang={lang}
          onLangChange={setLang}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />
        {children}
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </LanguageProvider>
  );
}
