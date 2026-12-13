"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { hasPopunder } from "@/lib/popunder";

const POPUNDER_SRC = "https://abscloud.org/1/7fe11d2f1947cc883aff592a8b9ee9ae";

// Read in the browser, not on the server: the pages are cached, so a server-side
// date would keep the trial running after it ends.
const LOADED_AT = Date.now();

/** Adsterra popunder: opens one ad tab on the first click of a page. */
export function Popunder() {
  const pathname = usePathname();
  if (!hasPopunder(pathname, LOADED_AT)) return null;
  return <Script src={POPUNDER_SRC} strategy="lazyOnload" data-cfasync="false" />;
}
