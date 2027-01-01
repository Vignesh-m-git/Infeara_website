// Unit tests for lib/header-menus.ts: the three things that close the header's menus.
//
//   npm run test:unit
//
// The menus are <details> elements, so the browser opens them and the browser's `name` groups keep one
// open at a time (pinned by tests/header-layout.test.mjs, and by tests/e2e/public.spec.ts in a real
// browser). What no HTML does is close a menu because the reader pressed somewhere else, used a link, or
// pressed Escape — that is the listeners in lib/header-menus.ts.
//
// jsdom runs them against a real document, so `closest`, event bubbling and the `open` property behave as
// specified rather than as this file imagines. Two things are deliberately not tested here, because jsdom
// does not do them: the `name` grouping, and a summary click toggling its own details. Neither is this
// module's job — it only ever clears `open`, and it is written so that a press on a menu label reaches no
// clear at all.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { JSDOM } from "jsdom";

const here = (path) => new URL(path, import.meta.url);
const text = (path) => readFileSync(here(path), "utf8");

async function load(path) {
  const { outputText } = ts.transpileModule(text(path), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
}

const menus = await load("../lib/header-menus.ts");

const MARKUP = `
<body>
  <header>
    <nav aria-label="Primary">
      <details name="infeara-primary-menu" id="services">
        <summary id="services-label">Services</summary>
        <div>
          <a href="/services" id="services-overview">Services overview</a>
          <details name="infeara-primary-submenu" id="cloud">
            <summary id="cloud-label">Cloud</summary>
            <a href="/services/cloud-hosting" id="cloud-link">Cloud hosting</a>
          </details>
        </div>
      </details>
      <details name="infeara-primary-menu" id="resources">
        <summary id="resources-label">Technical resources</summary>
        <a href="/insights" id="insights-link">Insights</a>
      </details>
    </nav>
    <details name="infeara-site-menu" id="burger">
      <summary id="burger-label">Open menu</summary>
      <a href="/contact" id="contact-link">Contact</a>
    </details>
  </header>
  <main id="page">
    <a href="/about" id="page-link">About us</a>
    <details id="faq"><summary>Question</summary><p>Answer</p></details>
  </main>
  <footer id="footer"><p>Infeara</p></footer>
</body>`;

/**
 * A document with the header menus in it, plus the module's listeners installed.
 * `openMenu("services")` marks a menu open the way the browser would; `press` and `use` send the events.
 */
function scene() {
  const dom = new JSDOM(`<html>${MARKUP}</html>`, { pretendToBeVisual: true });
  const { window } = dom;
  const { document } = window;
  // A real click on a link navigates; Next.js stops that. Stopping it here also keeps jsdom from
  // reporting "not implemented: navigation" for every link in the fixture.
  window.addEventListener("click", (event) => event.preventDefault(), true);

  const detach = menus.installHeaderMenuDismissal(document);
  const id = (name) => document.getElementById(name);
  const isOpen = (name) => id(name).open === true;

  return {
    document,
    window,
    id,
    detach,
    isOpen,
    openMenu(...names) {
      for (const name of names) id(name).open = true;
      return names;
    },
    /** Sends a pointer press. `null` presses the page background, i.e. the top of <main>. */
    press(name) {
      const target = name ? id(name) : id("page");
      target.dispatchEvent(new window.Event("pointerdown", { bubbles: true }));
      return target;
    },
    /** Sends the click that follows a press on a link. */
    use(name) {
      id(name).dispatchEvent(new window.Event("click", { bubbles: true }));
      return id(name);
    },
    pressEscape() {
      document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    },
  };
}

test("pressing anywhere outside the header closes the open menu", () => {
  const s = scene();
  s.openMenu("services");
  s.press("page-link");
  assert.equal(s.isOpen("services"), false, "a press on the page closed the menu");

  s.openMenu("burger");
  s.press(null);
  assert.equal(s.isOpen("burger"), false, "and so does a press on the background");
  s.detach();
});

test("a press on the header's own labels is left to the browser", () => {
  const s = scene();
  // This is the case that would break the menus if the module got greedy: a press on another menu label
  // must not be answered by closing things, because the browser is about to open that label's own panel,
  // and `name` is what closes the first one (see tests/header-layout.test.mjs).
  s.openMenu("services");
  s.press("resources-label");
  assert.equal(s.isOpen("services"), true, "the module does not second-guess the toggle");

  // Nor does a press inside an open panel: the reader is still in the menu.
  s.press("services-overview");
  assert.equal(s.isOpen("services"), true, "a press on a link is not a press outside");
  s.detach();
});

test("using a link closes the menu that held it, however deep the link was", () => {
  const s = scene();
  s.openMenu("services", "cloud");
  s.use("cloud-link");
  assert.equal(s.isOpen("cloud"), false, "the submenu closed");
  assert.equal(s.isOpen("services"), false, "and the menu it sits inside closed with it");
  s.detach();
});

test("a link on the page does not disturb a menu, and the menu's own links do", () => {
  const s = scene();
  s.openMenu("services");
  s.use("page-link");
  assert.equal(s.isOpen("services"), true, "the click was not in the header");

  s.use("contact-link");
  assert.equal(s.isOpen("services"), false, "the phone menu's link is in the header");
  s.detach();
});

test("Escape closes the menus", () => {
  const s = scene();
  s.openMenu("resources", "cloud");
  s.pressEscape();
  assert.deepEqual(
    [s.isOpen("resources"), s.isOpen("cloud"), s.isOpen("services")],
    [false, false, false],
    "every open menu is closed",
  );
  s.detach();
});

test("page accordions are never touched", () => {
  // The reason the selector is a prefix and not every <details>: a page has its own disclosures (the FAQ
  // list, a white paper's contents, the journey sections). Closing the menus must not collapse the
  // paragraph the reader is on.
  const s = scene();
  s.openMenu("services", "faq");
  s.press(null);
  assert.equal(s.isOpen("services"), false, "the header menu closed");
  assert.equal(s.isOpen("faq"), true, "the page's own disclosure stayed open");

  s.openMenu("services");
  s.pressEscape();
  s.use("page-link");
  assert.equal(s.isOpen("faq"), true, "Escape and a page link leave it alone too");
  s.detach();
});

test("detach removes the listeners", () => {
  const s = scene();
  s.detach();
  s.openMenu("services");
  s.press(null);
  s.pressEscape();
  assert.equal(s.isOpen("services"), true, "after unmount nothing is listening on the document");
});

test("only the header's groups are in scope, and the count is honest", () => {
  const s = scene();
  assert.deepEqual(
    menus.headerMenus(s.document).map((el) => el.id).sort(),
    ["burger", "cloud", "resources", "services"],
    "every dropdown named infeara- and nothing else",
  );

  s.openMenu("services", "burger");
  assert.equal(menus.closeHeaderMenus(s.document), 2, "two closed");
  assert.equal(menus.closeHeaderMenus(s.document), 0, "and a second pass has nothing to do");
  s.detach();
});

test("the header mounts them, without becoming a client component itself", () => {
  const header = text("../components/site/Header.tsx");
  const behavior = text("../components/site/HeaderMenuBehavior.tsx");

  assert.match(header, /<HeaderMenuBehavior \/>/, "the header renders the behaviour component");
  assert.doesNotMatch(header, /^\s*"use client";/m, "the header still renders on the server: it awaits the navigation data, and only the listeners need the browser");

  assert.ok(behavior.startsWith('"use client";'), "the component has to run in the browser");
  assert.match(behavior, /return null;/, "and it renders nothing: the markup is already there");
  assert.match(
    behavior,
    /useEffect\(\(\) => installHeaderMenuDismissal\(document\), \[\]\)/,
    "installed once on mount, and the effect returns the detach function",
  );
  assert.match(
    behavior,
    /closeHeaderMenus\(document\);\s*\}, \[pathname\]\)/,
    "the menus close again on every navigation",
  );
});
