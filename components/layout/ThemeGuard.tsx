"use client";

import { useEffect } from "react";
import { THEME_KEY } from "@/lib/theme";

// React can re-attach <html> on a client re-render (the root layout's singleton), which clears
// every attribute the inline <head> scripts set before paint: the saved theme and the "lite"
// flag. This puts them back the moment they go missing, before the next frame paints.
export function ThemeGuard() {
  useEffect(() => {
    const root = document.documentElement;
    const lite = root.dataset.lite;
    const restore = () => {
      let saved = "dark";
      try {
        saved = localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
      } catch {
        // Storage blocked: keep whatever is showing.
        saved = root.dataset.theme === "light" ? "light" : "dark";
      }
      if (root.dataset.theme !== saved) root.dataset.theme = saved;
      if (root.style.colorScheme !== saved) root.style.colorScheme = saved;
      if (lite && root.dataset.lite !== lite) root.dataset.lite = lite;
    };
    restore();
    const watch = new MutationObserver(restore);
    watch.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-lite", "style"] });
    return () => watch.disconnect();
  }, []);
  return null;
}
