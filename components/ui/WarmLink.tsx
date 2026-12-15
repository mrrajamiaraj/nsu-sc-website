"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { forwardRef, type ComponentPropsWithoutRef } from "react";

/**
 * next/link for the public pages, with one difference: a page is fetched ahead when the visitor
 * touches, points at or focuses its link, not as soon as the link scrolls into view. Scrolling the
 * homepage used to download some twenty pages this way, while the phone was busy scrolling.
 */
const WarmLink = forwardRef<HTMLAnchorElement, ComponentPropsWithoutRef<typeof NextLink>>(function WarmLink(
  { href, onPointerEnter, onTouchStart, onFocus, ...rest },
  ref,
) {
  const router = useRouter();
  const warm = () => {
    // Pages of this site only, and not a jump within the page.
    if (typeof href === "string" && href.startsWith("/") && !href.startsWith("//")) router.prefetch(href);
  };

  return (
    <NextLink
      ref={ref}
      href={href}
      {...rest}
      prefetch={false}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") warm();
        onPointerEnter?.(e);
      }}
      onTouchStart={(e) => {
        warm();
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        warm();
        onFocus?.(e);
      }}
    />
  );
});

export default WarmLink;
