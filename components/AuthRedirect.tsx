"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGetProfileQuery } from "@/store/api/auth.api";

export default function AuthRedirect() {
  const router = useRouter();
  const { data } = useGetProfileQuery();

  useEffect(() => {
    if (data?.user) {
      router.replace("/admin/dashboard");
    }
  }, [data, router]);

  return null;
}
