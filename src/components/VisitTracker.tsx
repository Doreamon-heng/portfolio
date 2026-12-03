"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const path = pathname || "/";
    const key = `portfolio-visit:${path}`;

    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch (error) {
      console.error("Could not access session storage for visit tracking.", error);
    }

    const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "";
    void fetch(`${apiBase}/api/public/visits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path }),
      keepalive: true,
    }).then((response) => {
      if (!response.ok) {
        console.error(`Visit tracking request failed with status ${response.status}.`);
      }
    }).catch((error: unknown) => {
      console.error("Visit tracking request failed.", error);
    });
  }, [pathname]);

  return null;
}
