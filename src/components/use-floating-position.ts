"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

type Point = { x: number; y: number };
type Bounds = { width: number; height: number; buttonSize: number };

const dragThreshold = 5;
const keyboardStep = 24;
const emptyBounds: Bounds = { width: 0, height: 0, buttonSize: 0 };

function clamp(value: number, max: number) {
  return Math.max(0, Math.min(value, max));
}

function travelArea(bounds: Bounds) {
  return { x: Math.max(0, bounds.width - bounds.buttonSize), y: Math.max(0, bounds.height - bounds.buttonSize) };
}

function constrain(point: Point, bounds: Bounds) {
  const travel = travelArea(bounds);
  return { x: clamp(point.x, travel.x), y: clamp(point.y, travel.y) };
}

export function useFloatingPosition(toggle: RefObject<HTMLButtonElement | null>, onDragStart: () => void) {
  const viewport = useRef<HTMLDivElement>(null);
  const preferredPosition = useRef<Point | null>(null);
  const defaultPosition = useRef<Point | null>(null);
  const currentPosition = useRef<Point | null>(null);
  const currentBounds = useRef(emptyBounds);
  const drag = useRef<{ id: number; start: Point; origin: Point; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [position, setPosition] = useState<Point | null>(null);
  const [bounds, setBounds] = useState(emptyBounds);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const headerToggle = document.querySelector(".site-header .menu-toggle");

    function measurePosition() {
      const area = viewport.current?.getBoundingClientRect();
      const buttonSize = toggle.current?.offsetWidth;
      if (!area?.width || !area.height || !buttonSize) return;
      const measured = { width: area.width, height: area.height, buttonSize };
      const travel = travelArea(measured);
      const rect = headerToggle?.getBoundingClientRect();
      const anchor = rect?.width
        ? { x: rect.left - area.left, y: rect.top + window.scrollY - area.top }
        : { x: travel.x - 14, y: 12 };

      defaultPosition.current = constrain(anchor, measured);
      const preferred = preferredPosition.current;
      const next = preferred ? { x: preferred.x * travel.x, y: preferred.y * travel.y } : defaultPosition.current;
      currentPosition.current = next;
      currentBounds.current = measured;
      setBounds(measured);
      setPosition(next);
    }

    const initialFrame = window.requestAnimationFrame(measurePosition);
    const areaObserver = new ResizeObserver(measurePosition);
    if (viewport.current) areaObserver.observe(viewport.current);
    if (headerToggle) areaObserver.observe(headerToggle);
    window.addEventListener("resize", measurePosition);
    return () => {
      window.cancelAnimationFrame(initialFrame);
      areaObserver.disconnect();
      window.removeEventListener("resize", measurePosition);
    };
  }, [toggle]);

  const resetPosition = useCallback(() => {
    const anchor = defaultPosition.current;
    if (!anchor) return;
    preferredPosition.current = null;
    drag.current = null;
    setDragging(false);
    currentPosition.current = anchor;
    setPosition(anchor);
  }, []);

  function updatePosition(point: Point) {
    const next = constrain(point, currentBounds.current);
    currentPosition.current = next;
    setPosition(next);
  }

  function savePosition() {
    const point = currentPosition.current;
    if (!point) return;
    const travel = travelArea(currentBounds.current);
    preferredPosition.current = { x: travel.x ? point.x / travel.x : 0, y: travel.y ? point.y / travel.y : 0 };
  }

  function startPointer(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || !currentPosition.current) return;
    suppressClick.current = false;
    drag.current = {
      id: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      origin: currentPosition.current,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePointer(event: PointerEvent<HTMLButtonElement>) {
    const movement = drag.current;
    if (!movement || movement.id !== event.pointerId) return;
    const delta = { x: event.clientX - movement.start.x, y: event.clientY - movement.start.y };

    if (!movement.moved) {
      if (Math.hypot(delta.x, delta.y) < dragThreshold) return;
      movement.moved = true;
      suppressClick.current = true;
      setDragging(true);
      onDragStart();
    }
    updatePosition({ x: movement.origin.x + delta.x, y: movement.origin.y + delta.y });
  }

  function finishPointer(event: PointerEvent<HTMLButtonElement>) {
    const movement = drag.current;
    if (!movement || movement.id !== event.pointerId) return;
    drag.current = null;
    if (movement.moved) {
      setDragging(false);
      savePosition();
    }
  }

  function moveWithKeyboard(event: KeyboardEvent<HTMLButtonElement>) {
    const origin = currentPosition.current;
    if (!origin) return;
    if (event.shiftKey && event.key === "Home" && defaultPosition.current) {
      event.preventDefault();
      onDragStart();
      resetPosition();
      return;
    }
    const offsets: Record<string, Point> = {
      ArrowLeft: { x: -keyboardStep, y: 0 },
      ArrowRight: { x: keyboardStep, y: 0 },
      ArrowUp: { x: 0, y: -keyboardStep },
      ArrowDown: { x: 0, y: keyboardStep },
    };
    const offset = offsets[event.key];
    if (!offset) return;

    event.preventDefault();
    onDragStart();
    updatePosition({ x: origin.x + offset.x, y: origin.y + offset.y });
    savePosition();
  }

  function canToggle(clickCount: number) {
    const handledDrag = clickCount > 0 && suppressClick.current;
    suppressClick.current = false;
    return !handledDrag;
  }

  return {
    viewport, position, bounds, dragging, resetPosition, canToggle,
    pointerHandlers: {
      onPointerDown: startPointer,
      onPointerMove: movePointer,
      onPointerUp: finishPointer,
      onPointerCancel: finishPointer,
      onLostPointerCapture: finishPointer,
      onKeyDown: moveWithKeyboard,
    },
  };
}
