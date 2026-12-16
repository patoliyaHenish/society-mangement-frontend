"use client";

import { useEffect } from "react";

export default function ScrollHint() {
  useEffect(() => {
    const downTimer = window.setTimeout(() => {
      window.scrollTo({ top: 120, behavior: "smooth" });
    }, 400);

    const upTimer = window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1000);

    return () => {
      window.clearTimeout(downTimer);
      window.clearTimeout(upTimer);
    };
  }, []);

  return null;
}
