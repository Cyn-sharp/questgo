"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

// Sends a logged-out visitor to login and remembers the page they asked for.
export function RedirectToLogin() {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    const next = `${pathname}${window.location.search}`;
    router.replace(`/login?next=${encodeURIComponent(next)}`);
  }, [router, pathname]);
  return null;
}
