"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function ProjectCarousel({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [{ canGoBack, canGoForward }, setScrollEdges] = useState({
    canGoBack: false,
    canGoForward: false,
  });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateScrollEdges = () => {
      const canGoBack = track.scrollLeft > 1;
      const canGoForward = track.scrollWidth - track.clientWidth - track.scrollLeft > 1;
      setScrollEdges((current) => {
        if (current.canGoBack === canGoBack && current.canGoForward === canGoForward) return current;
        return { canGoBack, canGoForward };
      });
    };

    const observer = new ResizeObserver(updateScrollEdges);
    observer.observe(track);
    track.addEventListener("scroll", updateScrollEdges, { passive: true });
    updateScrollEdges();

    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", updateScrollEdges);
    };
  }, []);

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track || (direction === -1 ? !canGoBack : !canGoForward)) return;

    const [first, second] = Array.from(track.children);
    if (!first || !second) return;

    const distance = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    track.scrollBy({ left: direction * distance });
  }

  return (
    <div className="selected-projects">
      <div className="selected-projects-heading">
        <h3 id="selected-projects-title">Selected projects</h3>
        <div className="project-carousel-controls">
          <button type="button" aria-label="Previous projects" aria-controls="selected-projects-list"
            aria-disabled={!canGoBack} onClick={() => move(-1)}>
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Next projects" aria-controls="selected-projects-list"
            aria-disabled={!canGoForward} onClick={() => move(1)}>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul className="project-carousel-track" id="selected-projects-list" aria-labelledby="selected-projects-title"
        ref={trackRef}>
        {children}
      </ul>
    </div>
  );
}
