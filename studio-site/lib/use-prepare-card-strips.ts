import { useLayoutEffect, useState, type RefObject } from "react";

// Only the decorative, repeated faces wait. The card shells, scroll geometry,
// anchors, accessible labels and animation clocks are present from the start.
export function usePrepareCardStrips(section: RefObject<HTMLElement | null>) {
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const element = section.current;
    if (!element) return;
    const lead = window.innerHeight * 2;
    const bounds = element.getBoundingClientRect();
    if (bounds.top <= window.innerHeight + lead && bounds.bottom >= -lead) {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: `${lead}px 0px` });
    observer.observe(element);
    return () => observer.disconnect();
  }, [section]);
  return ready;
}
