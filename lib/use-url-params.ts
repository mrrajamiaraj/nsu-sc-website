"use client";

import { useEffect, useState } from "react";

/**
 * Initial state from the address bar, read in the browser after hydration so the page itself
 * can be static and cached. The server (and the first paint) use `fallback`; when the URL asks
 * for something else the state switches once, and `key` changes so a component that only reads
 * its initial props on mount starts again from the new state.
 *
 * Not `useSearchParams()`: in a static page that hands rendering of everything under it to
 * the client, so the content would be missing from the HTML.
 */
export function useUrlParams<T>(parse: (params: URLSearchParams) => T, fallback: T): { value: T; key: number } {
  const [state, setState] = useState({ value: fallback, key: 0 });
  useEffect(() => {
    if (!window.location.search) return;
    const value = parse(new URLSearchParams(window.location.search));
    if (JSON.stringify(value) !== JSON.stringify(fallback)) setState({ value, key: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on mount
  }, []);
  return state;
}
