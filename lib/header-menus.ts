// Closing the header menus.
//
// The menus are <details> elements, and the browser owns that state: `name="infeara-..."` makes them an
// exclusive set (open one, it closes the others — see components/site/Header.tsx), and clicking the label
// opens one. Nothing in HTML closes a disclosure because you clicked somewhere else, or because you
// pressed Escape, or because the page changed underneath it. Those need a listener, so this is the whole
// of it: no state, no rendering, only the `open` attribute cleared on elements the server already sent.
//
// Kept out of the component so tests/header-menus.test.mjs can drive it in a real DOM instead of reading
// this file as a string.

/**
 * Every header dropdown belongs to a group prefixed `infeara-`, and the page's own disclosures are on the
 * other side of that prefix: the FAQ list and a white paper's contents carry no name, the journey sections
 * carry `engagement-journey`. So this selector cannot reach them, and closing the menus never collapses the
 * section a reader is in the middle of.
 */
export const HEADER_MENU_SELECTOR = "details[name^='infeara-']";

export function headerMenus(root: ParentNode): HTMLDetailsElement[] {
  return [...root.querySelectorAll<HTMLDetailsElement>(HEADER_MENU_SELECTOR)];
}

/** Closes whatever is open and reports how many it closed, so a caller can tell a no-op from an action. */
export function closeHeaderMenus(root: ParentNode): number {
  let closed = 0;
  for (const menu of headerMenus(root)) {
    if (!menu.open) continue;
    menu.open = false;
    closed += 1;
  }
  return closed;
}

/**
 * True when `target` is part of the header that carries the menus. A press on the page, the footer or the
 * skip link lands outside it, so it counts as "went somewhere else"; a press on a menu label or inside an
 * open panel does not, because that is the reader still using the menu.
 *
 * Duck-typed rather than `instanceof Element`: the node arrives from whichever window owns the document,
 * and in a test that is not the global one.
 */
function inMenuHeader(target: EventTarget | null): boolean {
  const node = target as { closest?(selectors: string): Element | null } | null;
  if (!node || typeof node.closest !== "function") return false;
  const header = node.closest("header");
  return header !== null && header.querySelector(HEADER_MENU_SELECTOR) !== null;
}

/**
 * Listens for the ways a menu should go away and returns the detach function.
 *
 * Called from a client component on mount; call the return value on unmount, so a header that is replaced
 * by another page's header does not leave its listeners behind on the document.
 */
export function installHeaderMenuDismissal(doc: Document): () => void {
  // "pointerdown" and not "click": a menu should be gone by the time the reader sees what they pressed on
  // to reach, and pointerdown fires for touch too, where "click" waits for a scroll to be ruled out.
  function onPointerDown(event: Event) {
    if (!inMenuHeader(event.target)) closeHeaderMenus(doc);
  }

  // Using a link closes the menu it lived in. Navigation usually does that on its own — a page rebuilds
  // its header — but a link that lands where the reader already stands ("Services overview" while on
  // /services) changes no address and remounts nothing, and the panel stayed open over the page.
  function onClick(event: Event) {
    const node = event.target as { closest?(selectors: string): Element | null } | null;
    const link = node && typeof node.closest === "function" ? node.closest("a[href]") : null;
    if (link && inMenuHeader(link)) closeHeaderMenus(doc);
  }

  // The keyboard way out. All menus close rather than only the innermost: none can be open alongside
  // another anyway, and Escape with the focus on the page body should still tidy up.
  function onKeyDown(event: Event) {
    if ((event as KeyboardEvent).key === "Escape") closeHeaderMenus(doc);
  }

  doc.addEventListener("pointerdown", onPointerDown);
  doc.addEventListener("click", onClick);
  doc.addEventListener("keydown", onKeyDown);

  return () => {
    doc.removeEventListener("pointerdown", onPointerDown);
    doc.removeEventListener("click", onClick);
    doc.removeEventListener("keydown", onKeyDown);
  };
}
