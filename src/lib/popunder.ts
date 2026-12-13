// One-week trial (14-20 Dec 2026): from this moment on, the popunder goes back to the mayor routes only.
export const SITE_WIDE_POPUNDER_END = Date.parse("2026-12-21T00:00:00-05:00");

const isUnder = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`);

/** Mayor routes always carry the popunder; the rest only during the trial. The donation page never does. */
export function hasPopunder(pathname: string, now: number): boolean {
  if (isUnder(pathname, "/alcaldes")) return true;
  return now < SITE_WIDE_POPUNDER_END && !isUnder(pathname, "/apoyanos");
}
