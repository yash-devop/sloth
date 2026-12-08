/**
 * Triage (`/inbox`) is the parent of the other nav items, so it can only be
 * active on an exact match — otherwise every `/inbox/*` route would light it up.
 */
export const isActivePath = (pathname: string, href: string) =>
  href === "/inbox" ? pathname === href : pathname.startsWith(href);
