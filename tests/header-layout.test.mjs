// Unit test for the header's "Talk to an expert" button on a phone.
//
//   npm run test:unit
//
// The button is meant to disappear below the `sm` breakpoint: the mobile menu carries the same button. It was written as
// `hidden ... sm:inline-flex` on the button itself, and it showed anyway: .btn-solid and .btn-primary set `display` in
// app/globals.css inside the same `@layer utilities` as Tailwind's own utilities, and later in the file, so they win over
// `hidden`. On a phone the button wrapped onto two lines and the page was 8 px wider than a 320 px screen.
//
// Seen by drawing the site at 320 px; measured again after the fix at 320, 390, 639 (hidden) and 640 up (shown).

import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const here = (path) => new URL(path, import.meta.url);
const stripComments = (source) => source.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

function tsxFiles(dir) {
  const out = [];
  const visit = (url) => {
    for (const entry of readdirSync(url, { withFileTypes: true })) {
      if (entry.isDirectory()) visit(new URL(`${entry.name}/`, url));
      else if (entry.name.endsWith(".tsx")) out.push(new URL(entry.name, url));
    }
  };
  visit(here(`../${dir}/`));
  return out;
}

test("the header button is hidden below sm by a wrapper, so the button's own display cannot undo it", () => {
  const header = stripComments(readFileSync(here("../components/site/Header.tsx"), "utf8"));
  assert.match(
    header,
    /<div className="hidden sm:block">\s*<Link href=\{primaryCta\.href\} className=\{overlay \? "btn-primary text-\[0\.82rem\]" : "btn-solid text-\[0\.82rem\]"\}>\s*\{primaryCta\.label\}\s*<\/Link>\s*<\/div>/,
  );
  // The mobile menu still has the button, so nothing is lost on a phone.
  assert.match(header, /<Link href=\{primaryCta\.href\} className="btn-primary mt-4 w-full justify-center text-sm">/);
});

test("no element combines a hide class with a button class: the button's display wins and it is never hidden", () => {
  const hides = (token) => token === "hidden" || /^[a-z0-9-]+:hidden$/.test(token);
  const isButton = (token) => /^(?:[a-z0-9-]+:)*btn-(?:solid|primary|outline|ghost)$/.test(token);
  const offenders = [];
  for (const dir of ["app", "components"]) {
    for (const url of tsxFiles(dir)) {
      const source = stripComments(readFileSync(url, "utf8"));
      for (const [, , literal] of source.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
        if (!literal.includes("btn-")) continue;
        const tokens = literal.split(/\s+/);
        if (tokens.some(hides) && tokens.some(isButton)) offenders.push(`${decodeURIComponent(url.pathname).replace(/^.*\/infeara_live\//, "")}: "${literal}"`);
      }
    }
  }
  assert.deepEqual(offenders, [], "put the hide class on a wrapper around the button instead (see components/site/Header.tsx)");
});

// ── One dropdown open at a time ────────────────────────────────────────────────────────────────
//
// Every menu in the header is a <details> opened by a click, so two of them could be open together:
// open "Services", then open "Technical resources", and the first panel stayed hanging over the page.
// `name` on <details> is the browser's own exclusive accordion — open one and it closes the others
// that share the name. Baseline since 3 September 2024 (Chrome and Edge 120, Safari 17.2,
// Firefox 130); on an older browser the menus open independently, which is what the site did
// everywhere until now, so nothing breaks there.
//
// The names are prefixed `infeara-` on purpose: the grouping is per page, not per component, so a
// plain name here would also capture the FAQ list on /faq, the contents list on a white paper and
// the journey sections. Those keep their own groups and must never share one with the header.

const HEADER_MENU_GROUPS = {
  "infeara-primary-menu": "the desktop menu bar, so one menu opens at a time",
  "infeara-primary-submenu": "the sub-service lists inside a desktop menu",
  "infeara-site-menu": "the phone menu button",
  "infeara-site-sections": "the sections of the phone menu",
  "infeara-site-submenu": "the sub-service lists inside the phone menu",
};

test("every header dropdown sits in an exclusive group, so only one can be open", () => {
  const header = readFileSync(here("../components/site/Header.tsx"), "utf8");
  const opened = [...header.matchAll(/<details\b([^>]*)>/gs)];
  assert.ok(opened.length >= 5, `expected the header's five dropdowns, found ${opened.length}`);

  const names = [];
  for (const [, attributes] of opened) {
    const name = /\bname=\{?"([^"]+)"\}?/.exec(attributes)?.[1];
    assert.ok(name, `a header dropdown has no name (${attributes.trim().slice(0, 50)}): it can open alongside another`);
    assert.ok(Object.hasOwn(HEADER_MENU_GROUPS, name), `unknown dropdown group "${name}" — add it to HEADER_MENU_GROUPS with a reason`);
    names.push(name);
  }
  assert.equal(new Set(names).size, Object.keys(HEADER_MENU_GROUPS).length, "each level of the header has its own group");
});

test("a submenu does not share its own menu's group, and the header shares none with a page", () => {
  const header = readFileSync(here("../components/site/Header.tsx"), "utf8");
  // A nested <details> carrying its parent's name would close the very menu it lives inside.
  assert.match(header, /name="infeara-primary-menu"[\s\S]*name="infeara-primary-submenu"/);
  assert.match(header, /name="infeara-site-menu"[\s\S]*name="infeara-site-sections"[\s\S]*name="infeara-site-submenu"/);

  const reused = [];
  for (const dir of ["app", "components"]) {
    for (const url of tsxFiles(dir)) {
      if (url.pathname.endsWith("Header.tsx")) continue;
      const source = readFileSync(url, "utf8");
      for (const group of Object.keys(HEADER_MENU_GROUPS)) {
        if (source.includes(group)) reused.push(`${url.pathname}: "${group}"`);
      }
    }
  }
  assert.deepEqual(reused, [], "a header menu group was used outside the header: the browser groups by name across the whole page");
});
