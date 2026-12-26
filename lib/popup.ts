"use client";

import { useEffect, useRef } from "react";

// What every pop-up needs: the page behind held still, and focus handed back to the control
// that opened it. Safari doesn't focus a button when it's tapped, so document.activeElement
// can't tell what opened a pop-up there; the last press can.

let pressed: { el: HTMLElement; at: number } | null = null;
if (typeof document !== "undefined") {
  document.addEventListener(
    "click",
    (e) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("a[href], button, [tabindex]") : null;
      if (el) pressed = { el, at: performance.now() };
    },
    true,
  );
}

/** The control that opened a pop-up. Call it as the pop-up opens. */
export function openedBy(): HTMLElement | null {
  if (pressed?.el.isConnected && performance.now() - pressed.at < 1000) return pressed.el;
  const active = document.activeElement;
  return active instanceof HTMLElement && active !== document.body ? active : null;
}

/** Focus back to `el`, unless the reader has already moved on to something else. */
export function giveFocusBack(el: HTMLElement | null, from?: HTMLElement | null) {
  const active = document.activeElement;
  if (active && active !== document.body && active.isConnected && !from?.contains(active)) return;
  if (el?.isConnected) el.focus({ preventScroll: true });
}

/** While `open`, the page behind doesn't scroll. */
export function useLockPage(open: boolean) {
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = before;
    };
  }, [open]);
}

/** The browser's own "close this" signal. TypeScript doesn't know it yet. */
type CloseWatcher = { onclose: (() => void) | null; destroy: () => void };

/**
 * While `open`, Android's Back button closes the pop-up instead of leaving the page. The last
 * one opened closes first. Browsers without CloseWatcher (before Chrome 126) keep leaving the page.
 */
export function useBackCloses(open: boolean, onClose: () => void) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const Watcher = (window as { CloseWatcher?: new () => CloseWatcher }).CloseWatcher;
    if (!open || !Watcher) return;
    const watcher = new Watcher();
    watcher.onclose = () => close.current();
    return () => watcher.destroy();
  }, [open]);
}
