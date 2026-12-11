"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { sectionNavigation } from "@/content/navigation";
import { useFloatingPosition } from "./use-floating-position";
import styles from "./floating-navigation.module.css";

const cardWidth = 230;
const cardGap = 10;
const cardHeight = 246;
type SectionId = (typeof sectionNavigation)[number]["id"];

export function FloatingNavigation() {
  const pathname = usePathname();
  const destination = useRef<SectionId>(undefined);
  const rememberDestination = useCallback((id: SectionId) => {
    destination.current = id;
  }, []);
  const scrollToDestination = useCallback(() => {
    const id = destination.current;
    if (!id || window.location.hash !== `#${id}`) return;

    const section = document.getElementById(id);
    if (!section?.getClientRects().length) return;
    destination.current = undefined;
    section.scrollIntoView();
  }, []);

  return <FloatingNavigationControls key={pathname} pathname={pathname}
    rememberDestination={rememberDestination} scrollToDestination={scrollToDestination} />;
}

function FloatingNavigationControls({ pathname, rememberDestination, scrollToDestination }: {
  pathname: string;
  rememberDestination: (id: SectionId) => void;
  scrollToDestination: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>();
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const navigationId = useId();
  const { viewport, position, bounds, dragging, resetPosition, canToggle, pointerHandlers } =
    useFloatingPosition(toggle, () => setOpen(false));
  const currentSection = pathname === "/work" || pathname.startsWith("/work/") ? "my-work" : activeSection;

  useEffect(() => {
    const header = document.querySelector(".site-header-bar");
    if (!header) return;

    const mobile = window.matchMedia("(max-width: 767px)");
    const updateVisibility = () => {
      const showFloating = mobile.matches && header.getBoundingClientRect().bottom <= 0;
      setVisible(showFloating);
      if (!showFloating) {
        setOpen(false);
        resetPosition();
      }
    };

    const headerObserver = new ResizeObserver(updateVisibility);
    headerObserver.observe(header);
    window.addEventListener("scroll", updateVisibility, { passive: true });
    mobile.addEventListener("change", updateVisibility);
    return () => {
      headerObserver.disconnect();
      window.removeEventListener("scroll", updateVisibility);
      mobile.removeEventListener("change", updateVisibility);
    };
  }, [resetPosition]);

  useEffect(() => {
    if (pathname !== "/" || !("IntersectionObserver" in window)) return;

    const main = document.getElementById("main-content");
    if (!main) return;

    const sections = new Map<Element, SectionId>();
    let observer: IntersectionObserver | undefined;

    function observeSections() {
      if (!sections.size) return;
      observer?.disconnect();
      // Observe a reading line near the top so short and tall sections use the same rule.
      const height = window.innerHeight;
      const readingLine = Math.round(height * .2);
      const intersecting = new Set<Element>();
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) intersecting.add(entry.target);
          else intersecting.delete(entry.target);
        }
        const active = [...sections.keys()].findLast((section) => intersecting.has(section));
        setActiveSection(active ? sections.get(active) : undefined);
      }, { rootMargin: `-${readingLine}px 0px -${height - readingLine - 1}px 0px` });

      for (const section of sections.keys()) observer.observe(section);
    }

    function findSections() {
      const previousCount = sections.size;
      for (const { id } of sectionNavigation) {
        const section = document.getElementById(id);
        if (section && section.getClientRects().length) sections.set(section, id);
      }

      scrollToDestination();
      if (sections.size > previousCount) observeSections();
      if (sections.size === sectionNavigation.length) contentObserver.disconnect();
    }

    // The homepage can arrive after its route loading screen has already mounted.
    const contentObserver = new MutationObserver(findSections);
    contentObserver.observe(main, { childList: true, subtree: true });
    findSections();
    window.addEventListener("resize", observeSections);
    return () => {
      contentObserver.disconnect();
      observer?.disconnect();
      window.removeEventListener("resize", observeSections);
    };
  }, [pathname, scrollToDestination]);

  useEffect(() => {
    if (!open) return;

    function closeOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus({ preventScroll: true });
    }

    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const width = Math.min(cardWidth, bounds.width);
  const x = position?.x ?? 0;
  const y = position?.y ?? 0;
  const roomBelow = bounds.height - y - bounds.buttonSize - cardGap;
  const roomAbove = y - cardGap;
  const opensBelow = roomBelow >= cardHeight || roomBelow >= roomAbove;
  const cardLeft = Math.min(Math.max(0, x + bounds.buttonSize - width), bounds.width - width) - x;
  const ready = visible && position !== null;
  const Icon = open ? X : Menu;

  return (
    <div ref={viewport} className={styles.viewport}>
      <div ref={container} className={styles.floating} data-floating-navigation data-visible={ready} data-dragging={dragging}
        style={position ? { left: x, top: y } : undefined} inert={!ready}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}>
        <button ref={toggle} type="button" className={`menu-toggle ${styles.toggle}`}
          aria-label={open ? "Close floating navigation" : "Open floating navigation"}
          aria-controls={navigationId} aria-expanded={open} aria-describedby={`${navigationId}-help`}
          {...pointerHandlers} onClick={(event) => {
            if (canToggle(event.detail)) setOpen((expanded) => !expanded);
          }}>
          <Icon size={19} aria-hidden="true" />
        </button>
        <span className="sr-only" id={`${navigationId}-help`}>
          Drag or use the arrow keys to move this button. Press Shift and Home to return it to the top right.
        </span>
        <nav className={styles.card} id={navigationId} aria-label="Floating navigation" data-open={open}
          data-side={opensBelow ? "below" : "above"} inert={!open}
          style={{ left: cardLeft, width, maxHeight: Math.max(0, opensBelow ? roomBelow : roomAbove) }}>
          <ul>
            {sectionNavigation.map(({ id, label, href }) => (
              <li key={id}>
                <Link href={href} scroll={pathname === "/"} aria-current={currentSection === id ? "location" : undefined}
                  onNavigate={() => {
                    if (pathname !== "/") rememberDestination(id);
                  }} onClick={() => {
                    setOpen(false);
                    toggle.current?.focus({ preventScroll: true });
                  }}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
