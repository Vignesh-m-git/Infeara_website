"use client";

// The behaviour the header's menus are missing, in a component of its own so the header itself stays a
// server component: `components/site/Header.tsx` awaits the navigation data and renders plain markup, and
// moving all of that behind "use client" would ship the menu tree to the browser for the sake of three
// listeners. This renders nothing. The rules live in lib/header-menus.ts.

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { closeHeaderMenus, installHeaderMenuDismissal } from "@/lib/header-menus";

export function HeaderMenuBehavior() {
  const pathname = usePathname();

  useEffect(() => installHeaderMenuDismissal(document), []);

  // A menu opened just before the reader moved on has to be closed by the move itself. Most clicks rebuild
  // the page and its header with them, but a link that keeps the reader on the same route does not, and
  // then the panel is still hanging over the new screen.
  useEffect(() => {
    closeHeaderMenus(document);
  }, [pathname]);

  return null;
}
