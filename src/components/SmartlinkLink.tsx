"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { claimSmartlinkOpening, SMARTLINK_URL } from "@/lib/smartlink";

/**
 * A session cookie (no Expires/Max-Age) is shared by every tab and cleared when
 * the browser closes, which is exactly "once per browser session".
 * sessionStorage would reset in each new tab.
 */
const sessionCookie = {
  getItem(key: string): string | null {
    const match = document.cookie.split("; ").find((pair) => pair.startsWith(`${key}=`));
    return match ? match.slice(key.length + 1) : null;
  },
  setItem(key: string, value: string): void {
    document.cookie = `${key}=${value}; path=/; SameSite=Lax`;
  },
};

/**
 * Opens the ad Smartlink in a new tab the first time it is called in a browser
 * session, and says whether it did. Call it only from a user gesture (click or
 * key press) on a news link or button: the site has no other ads.
 */
export function openSmartlinkOnce(): boolean {
  const claimed = claimSmartlinkOpening(sessionCookie);
  if (claimed) window.open(SMARTLINK_URL, "_blank", "noopener,noreferrer");
  return claimed;
}

/** Modified clicks (new tab, etc.) carry no ad: the visitor chose where to go. */
const isPlainClick = (event: MouseEvent) =>
  !(event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0);

/** Internal link to the news that, on the first click of the session, also opens the ad in a new tab. */
export function SmartlinkLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        if (isPlainClick(event)) openSmartlinkOnce();
      }}
    />
  );
}

/** Link to an article in its own outlet. It opens in a new tab, except on the click that carries the session's ad. */
export function NoticiaLink({ href, className, children }: { href: string } & Pick<ComponentProps<"a">, "className" | "children">) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(event) => {
        if (!isPlainClick(event) || !openSmartlinkOnce()) return;
        // Browsers allow one new tab per click and the ad took it: without this the article would be blocked.
        event.preventDefault();
        // Read from the DOM, where React has already neutralized a `javascript:` URL coming from a feed.
        window.location.assign(event.currentTarget.href);
      }}
    >
      {children}
    </a>
  );
}
