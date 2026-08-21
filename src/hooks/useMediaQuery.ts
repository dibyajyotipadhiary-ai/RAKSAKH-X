import { useEffect, useState } from "react";

/**
 * Returns true when the viewport is below the given breakpoint width.
 * Defaults to Tailwind's `md` breakpoint (768px).
 */
export function useMediaQuery(breakpoint = 768): boolean {
  const [matches, setMatches] = useState(
    () => window.innerWidth < breakpoint,
  );

  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    setMatches(query.matches);

    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    query.addEventListener("change", handler);
    return () => query.removeEventListener("change", handler);
  }, [breakpoint]);

  return matches;
}
