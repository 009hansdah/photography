import { useState, useEffect } from "react";

const QUERIES = {
  xl: "(min-width: 1280px)",
  lg: "(min-width: 1024px)",
  md: "(min-width: 768px)",
  sm: "(min-width: 480px)",
};

export default function useBreakpoint() {
  const [bp, setBp] = useState("base");

  useEffect(() => {
    const mqls = Object.entries(QUERIES).map(([key, q]) => [
      key,
      window.matchMedia(q),
    ]);
    const evaluate = () => {
      const match = mqls.find(([, mql]) => mql.matches);
      setBp(match ? match[0] : "base");
    };
    evaluate();
    mqls.forEach(([, mql]) => mql.addEventListener("change", evaluate));
    return () =>
      mqls.forEach(([, mql]) => mql.removeEventListener("change", evaluate));
  }, []);

  return bp;
}
