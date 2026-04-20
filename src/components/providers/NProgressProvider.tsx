"use client";

import { useEffect, useCallback, useRef } from "react";
import NProgress from "nprogress";
import { usePathname, useSearchParams } from "next/navigation";

interface NProgressProviderProps {
  children?: React.ReactNode;
}

export function NProgressProvider({ children }: NProgressProviderProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isNavigatingRef = useRef(false);

  // Configure NProgress once
  useEffect(() => {
    NProgress.configure({ showSpinner: false });
  }, []);

  // Handle route completion
  useEffect(() => {
    if (isNavigatingRef.current) {
      isNavigatingRef.current = false;
      NProgress.done();
    }
  }, [pathname, searchParams]);

  // Listen for link clicks to start progress bar
  useEffect(() => {
    const handleLinkClick = (e: MouseEvent) => {
      const target = e.target as HTMLAnchorElement;
      const link = target.closest("a");

      if (!link) return;

      const href = link.getAttribute("href");

      // Check if it's an internal navigation
      if (href && (href.startsWith("/") || href.startsWith("./") || href.startsWith("../"))) {
        // Skip hash-only navigation
        if (href.startsWith("#")) return;

        isNavigatingRef.current = true;
        NProgress.start();
      }
    };

    // Handle back/forward browser navigation
    const handlePopState = () => {
      isNavigatingRef.current = true;
    };

    document.addEventListener("click", handleLinkClick);
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("click", handleLinkClick);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return <>{children}</>;
}