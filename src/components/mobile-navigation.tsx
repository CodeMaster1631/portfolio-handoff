"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function MobileNavigation({ links }: { links: readonly { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }

    function closeOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsidePress);
    };
  }, [open]);

  const Icon = open ? X : Menu;

  return (
    <div className="mobile-menu" ref={container}>
      <button
        type="button"
        className="menu-toggle"
        ref={toggle}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-controls="mobile-nav"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Icon size={19} aria-hidden="true" />
      </button>
      <nav aria-label="Main navigation" id="mobile-nav" hidden={!open}>
        {links.map(({ label, href }) => (
          <Link key={href} href={href} onClick={() => {
            setOpen(false);
            toggle.current?.focus();
          }}>{label}</Link>
        ))}
      </nav>
    </div>
  );
}
