"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { siteTopId } from "@/content/navigation";

export function StickyHeader({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const marker = useRef<HTMLSpanElement>(null);
  const destination = useRef<string>(undefined);
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    if (!marker.current || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting));
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const hash = destination.current;
    const main = document.getElementById("main-content");
    if (pathname !== "/" || !hash || !main) return;

    // A route loader can commit the URL before the homepage section is on screen.
    function scrollToSection() {
      if (!hash || window.location.hash !== hash) return;
      const section = document.getElementById(hash.slice(1));
      if (!section?.getClientRects().length) return;
      destination.current = undefined;
      observer.disconnect();
      section.scrollIntoView();
    }

    const observer = new MutationObserver(scrollToSection);
    observer.observe(main, { childList: true, subtree: true });
    const frame = window.requestAnimationFrame(scrollToSection);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      destination.current = undefined;
    };
  }, [pathname]);

  function rememberSection(event: MouseEvent<HTMLDivElement>) {
    if (pathname === "/" || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest<HTMLAnchorElement>('a[href^="/#"]');
    destination.current = link?.hash;
  }

  return (
    <>
      <span className="site-top" id={siteTopId} ref={marker} aria-hidden="true" />
      <div className="site-header-shell" data-stuck={stuck} onClickCapture={rememberSection}>
        <div className="site-header-bar">{children}</div>
      </div>
    </>
  );
}
