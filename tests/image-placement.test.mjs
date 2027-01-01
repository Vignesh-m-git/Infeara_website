// One photograph, one place.
//
// Why this file exists: the picture library held 32 photographs for 88 placements, so
// `client-meeting` turned up on fifteen pages, `runbook-desk` on thirteen, and /about and
// /careers showed the same photograph twice on themselves. The Technical resources pages were the
// worst of it: a picture in the split hero, another beside the featured card, and on a guide a
// portrait one standing in a sidebar. The library is now explicit about the Technical resources
// pages — `contentBands` in lib/site-images.ts keys one picture to one page path or one article
// slug — and these tests hold that line: no picture is used twice, and it sits between the content
// in landscape rather than beside the text.
//
// No build, no server, no Supabase. lib/site-images.ts has no imports, so it is compiled and
// imported directly, the way tests/white-paper-layout.test.mjs does it.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const here = (path) => new URL(path, import.meta.url);
const code = (path) => readFileSync(here(path), "utf8");

const registry = await (async () => {
  const { outputText } = ts.transpileModule(code("../lib/site-images.ts"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
})();

const TECHNICAL_PAGES = [
  "../app/insights/page.tsx",
  "../app/blogs/page.tsx",
  "../app/case-studies/page.tsx",
  "../app/white-papers/page.tsx",
  "../app/insights/[slug]/page.tsx",
  "../app/blogs/[slug]/page.tsx",
  "../app/case-studies/[slug]/page.tsx",
  "../app/white-papers/[slug]/page.tsx",
];

/** Width and height from a JPEG's start-of-frame marker — no dependency needed for one number. */
function jpegSize(path) {
  const data = readFileSync(path);
  let i = 2;
  while (i < data.length - 9) {
    if (data[i] !== 0xff) {
      i += 1;
      continue;
    }
    const marker = data[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: data.readUInt16BE(i + 5), width: data.readUInt16BE(i + 7) };
    }
    i += 2 + data.readUInt16BE(i + 2);
  }
  throw new Error(`${path}: no start-of-frame marker`);
}

// ── One picture, one place ──────────────────────────────────────────────────────────────────────

test("no two places are given the same picture", () => {
  const seen = new Map();
  for (const [key, image] of Object.entries(registry.contentBands)) {
    for (const [otherKey, other] of Object.entries(registry.contentBands)) {
      if (key !== otherKey && image.src === other.src) {
        assert.fail(`${image.src} is given to both "${key}" and "${otherKey}"`);
      }
    }
    seen.set(image.src, key);
  }
  assert.equal(seen.size, Object.keys(registry.contentBands).length, "each picture belongs to one key");
});

test("every picture a page is promised is actually in public/", () => {
  for (const [key, image] of Object.entries(registry.contentBands)) {
    assert.match(image.src, /^\/site\//, `${key}: a band lives under /site, not somewhere new`);
    assert.ok(existsSync(here(`../public${image.src}`)), `${key}: ${image.src} is missing from public/`);
    assert.ok(image.alt.length > 40, `${key}: the picture needs alt text that says what is in it`);
  }
});

test("every band is landscape, and matches the 16:9 the frame crops to", () => {
  for (const [key, image] of Object.entries(registry.contentBands)) {
    const { width, height } = jpegSize(here(`../public${image.src}`));
    assert.ok(width > height, `${key}: ${width}x${height} is not landscape`);
    const ratio = width / height;
    assert.ok(Math.abs(ratio - 16 / 9) < 0.05, `${key}: ${width}x${height} is ${ratio.toFixed(3)}, not 16:9`);
  }
});

test("a page or article with no picture of its own gets none, not a hashed stand-in", () => {
  assert.equal(registry.bandImage("a-guide-nobody-has-published"), null);
  const source = code("../lib/site-images.ts");
  const bandFunction = source.slice(source.indexOf("export function bandImage"));
  assert.ok(bandFunction.length > 0, "bandImage is gone");
  // pick() is the hash over the seed that used to hand any unmapped page one of six photographs.
  assert.doesNotMatch(bandFunction.slice(0, 400), /pick\(/, "bandImage falls back to the hash again");
});

test("the band sits in the middle of the article it is given", () => {
  for (const count of [2, 3, 4, 5, 7, 10, 11, 12]) {
    const split = registry.bandSplit(count);
    assert.ok(split >= 1, `${count} sections: the band falls before the first section`);
    assert.ok(split <= count - 1, `${count} sections: the band falls after the last section`);
    assert.ok(split >= Math.min(2, count - 1), `${count} sections: the band is too near the top`);
  }
});

// ── The Technical resources layout: between the content, not beside it ──────────────────────────

test("a Technical resources page places its picture in the flow of the page", () => {
  for (const page of TECHNICAL_PAGES) {
    const source = code(page);
    assert.match(source, /<ContentBand/, `${page}: no band on a Technical resources page`);
    assert.match(source, /@\/components\/site\/ContentBand/, `${page}: the band is not imported`);
  }
});

test("the section pages keep their picture out of the split hero", () => {
  for (const page of ["../app/insights/page.tsx", "../app/blogs/page.tsx", "../app/case-studies/page.tsx"]) {
    const source = code(page);
    assert.doesNotMatch(source, /image=\{figureImage\(/, `${page}: the hero shows the picture beside the title again`);
  }
});

test("a guide or a post does not stand its picture in a sidebar", () => {
  for (const page of ["../app/insights/[slug]/page.tsx", "../app/blogs/[slug]/page.tsx"]) {
    const source = code(page);
    assert.doesNotMatch(source, /layout="portrait"/, `${page}: a portrait picture is back beside the text`);
    assert.doesNotMatch(source, /<aside/, `${page}: the picture column is back`);
    // The body is split at its middle section and the band fills the gap.
    assert.match(source, /bandSplit\(/, `${page}: the band's position is not the shared rule`);
  }
});

// One band is the rule; /case-studies carries three, because three blocks of its content are
// separated by pictures. Each of those three has its own key, so its own picture.
const BANDS_PER_PAGE = {
  "../app/insights/page.tsx": 1,
  "../app/blogs/page.tsx": 1,
  "../app/case-studies/page.tsx": 3,
  "../app/white-papers/page.tsx": 1,
  "../app/insights/[slug]/page.tsx": 1,
  "../app/blogs/[slug]/page.tsx": 1,
  "../app/case-studies/[slug]/page.tsx": 1,
  "../app/white-papers/[slug]/page.tsx": 1,
};

test("the band is asked for by the page or the article it belongs to", () => {
  for (const [page, expected] of Object.entries(BANDS_PER_PAGE)) {
    const source = code(page);
    const keys = [...source.matchAll(/bandKey=(?:"([^"]+)"|\{([^}]+)\})/g)].map((m) => m[1] ?? m[2]);
    assert.equal(keys.length, expected, `${page}: expected ${expected} band, found ${keys.length} (${keys.join(", ")})`);
    for (const key of keys) {
      // A key named from the content (an article's own slug) can only be answered by the database.
      if (!/\.slug$/.test(key)) {
        assert.ok(registry.bandImage(key), `${page}: bandKey "${key}" has no picture in the registry`);
      }
    }
  }
  // A section page names its own path; an article page names the content, never a fixed key,
  // so two articles can never be handed the same picture by accident.
  assert.match(code("../app/insights/page.tsx"), /bandKey="\/insights"/);
  assert.match(code("../app/insights/[slug]/page.tsx"), /bandKey=\{insight\.slug\}/);
  assert.match(code("../app/blogs/[slug]/page.tsx"), /bandKey=\{post\.slug\}/);
  assert.match(code("../app/case-studies/[slug]/page.tsx"), /bandKey=\{study\.slug\}/);
  assert.match(code("../app/white-papers/[slug]/page.tsx"), /bandKey=\{paper\.slug\}/);
});

// ── The page-level repeats that started this ────────────────────────────────────────────────────

test("a page never shows the same photograph twice", () => {
  // /about and /careers used the hero photograph (seed 4 and seed 8, both client-meeting) for their
  // schematic as well, so the same picture appeared twice on one page.
  const pairs = [
    ["../app/about/page.tsx", 4, "Company structure"],
    ["../app/careers/page.tsx", 8, "Hiring process"],
  ];
  for (const [page, heroSeed, label] of pairs) {
    const source = code(page);
    assert.match(source, new RegExp(`figureImage\\(${heroSeed}\\)`), `${page}: the hero seed moved, update this test`);
    const hero = registry.figureImage(heroSeed).src;
    const schematic = registry.schematicImage(label, "", "layers").src;
    assert.notEqual(hero, schematic, `${page}: the hero and the "${label}" schematic are both ${hero}`);
  }

  // The Technical resources pages take their pictures from contentBands: a page with more than one
  // band has to give each one its own key, and so its own file.
  for (const page of TECHNICAL_PAGES) {
    const files = [...code(page).matchAll(/bandKey="([^"]+)"/g)]
      .map((match) => registry.bandImage(match[1])?.src)
      .filter(Boolean);
    assert.equal(new Set(files).size, files.length, `${page}: two bands on this page resolve to the same file`);
  }
});

test("the library still says which photograph each seed and label means", () => {
  // Guards the resolution the tests above depend on: an unmapped seed resolves by hash, which is
  // exactly what made the repeats invisible.
  for (const seed of [1, 3, 4, 6, 8, 41, 61, 91, 131, 161]) {
    const image = registry.figureImage(seed);
    assert.ok(image.src.startsWith("/site/"), `seed ${seed} resolves to ${image.src}`);
    assert.ok(image.alt.length > 20, `seed ${seed} has no useful alt text`);
  }
});
