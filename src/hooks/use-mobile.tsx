import { useEffect, useState } from "react";

const MOBILE_WIDTH = 768;

/**
 * Returns true on screens smaller than the mobile breakpoint.
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${MOBILE_WIDTH - 1}px)`);

    const update = (e: MediaQueryListEvent | MediaQueryList) => {
      setIsMobile(e.matches);
    };

    // Initial value
    update(query);

    // Listen for changes
    query.addEventListener("change", update);

    return () => query.removeEventListener("change", update);
  }, []);

  return isMobile;
}
