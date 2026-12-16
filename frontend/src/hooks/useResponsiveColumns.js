import { useMemo } from "react";
import useBreakpoint from "./useBreakpoint";

const COLS_BY_BREAKPOINT = { base: 2, sm: 2, md: 3, lg: 3, xl: 3 };

export default function useResponsiveColumns(photos) {
  const bp = useBreakpoint();
  const colCount = COLS_BY_BREAKPOINT[bp] ?? 3;

  return useMemo(() => {
    const cols = Array.from({ length: colCount }, () => []);
    const heights = new Array(colCount).fill(0);
    photos.forEach((p) => {
      const shortest = heights.indexOf(Math.min(...heights));
      cols[shortest].push(p);
      heights[shortest] += p.height / p.width; // approximate rendered height
    });
    return cols;
  }, [photos, colCount]);
}
