# Platform configuration record — 19 December 2026

**Method:** read-only checks against the connected tooling (GitHub, Vercel, Supabase), a local
`npm ci`, `npm run typecheck`, `npm run test:unit`, and DNS lookups from a Linux box. Nothing here
is inferred from an earlier note: where a note and the live platform disagree, the live platform is
written down and the note is named. No secret value is recorded — keys are identified by name only.

No code, no data and no setting was changed while this was written.

---

## 1. The three connections

| Layer | Identifier | State |
| :--- | :--- | :--- |
| Git | `Vignesh-m-git/Infeara_website` (repo id `1503231756`), public | Reachable. `gh` works. |
| Supabase | project `infeara-mumbai`, ref `kbelphvjlsvbsktgriwc`, org `cqlldgalerfmzssuzckz` | Reachable. SQL reads work. |
| Vercel | project `infeara_website`, id `prj_mBGKFykiX6oloxhzpPIt91hJYx6H`, team `team_f9K7szWSZFuN4PVsx4YM15Wo` (`vignesh-m-gits-projects`) | Reachable. Env, deployments, domains read. |

## 2. Git: the history is new, the notes are the real record

- **The repository was created 2026-12-19 12:34 UTC**, i.e. today. `main` has exactly three commits:
  `a1589b1` "Initial upload of Infeara website", `35826fc` "Install Vercel Speed Insights",
  `aa7e495` (merge of PR #1). Two branches, one pull request, one Actions run.
- The development history the notes describe — PRs up to #28, the Sydney→Mumbai move, the SEO
  work of 21 November — is **not in this repository's git log**. It was uploaded as a snapshot.
  `notes/build-log.md` (1,300 lines) and the other notes are therefore the only history. Treat them
  as the source of truth for decisions, and the platform APIs as the source of truth for state.
- The sandbox clone arrived shallow (depth 1); `git fetch --unshallow` returns the same 3 commits,
  so the depth was not hiding anything.
- **CI has never been green here.** `Service page SEO validation` ran once, on PR #1, on
  2026-12-19 14:23 UTC: `Set up job`, `Check out repository`, `Set up Node.js`, `Install dependencies`,
  `Type check` all success; **`Unit tests` failure**; the PR was merged anyway. The local run below
  reproduces it, so the failure is in the repository, not in the environment.

## 3. Supabase (`infeara-mumbai`)

`ap-south-1` (Mumbai), Postgres **17.12**, channel `ga`, status `ACTIVE_HEALTHY`. All of db, auth,
rest, storage and pooler report healthy. GoTrue `v2.200.0`.

**One exception worth knowing:** the health payload puts the **realtime node in `us-east-1`**, not in
Mumbai. The lead-notes chat rides realtime, so that one feature keeps a trans-Atlantic hop. This does
not contradict `notes/hosting-region.md` — that note is careful never to claim *all* data stays in
India — but it is a third place where a leg leaves the country (besides the CDN and analytics).

### Schema and content (live counts)

15 tables in `public`: `audit_log`, `blog_posts`, `case_studies`, `faq_groups`, `industries`,
`insights`, `job_openings`, `lead_notes`, `leads`, `legal_documents`, `media`, `profiles`,
`services`, `sub_services`, `white_papers`. Every content table carries 5 RLS policies
(`leads` 4, `media` 4, `profiles` 3, `lead_notes` 3, `audit_log` 1).

| Table | Published | Rows | | Table | Published | Rows |
| :--- | ---: | ---: | :--- | :--- | ---: | ---: |
| services | 10 | 10 | | job_openings | 0 | 0 |
| sub_services | 18 | 18 | | leads | — | 2 |
| insights | 5 | 5 | | lead_notes | — | 2 |
| blog_posts | 4 | 4 | | profiles | — | 1 |
| case_studies | 3 | 3 | | audit_log | — | 60 |
| white_papers | 1 | 1 | | | | |
| industries | 8 | 8 | | | | |
| faq_groups | 5 | 5 | | | | |
| legal_documents | 3 | 3 | | | | |

Nothing is in draft, scheduled or archived: every row that exists is published. `profiles` holds one
account, so no stray or self-registered staff account has accumulated. `job_openings` is empty, which
matches the site's "no open roles" state. The 2026-11-28 "4 leads" figure and today's 2 are not a
loss: `audit_log` shows `leads / import 1`, `leads / insert 2` and **`leads / delete 4`** — leads were
removed deliberately in the CMS, and the deletions are on the record.

### Migration drift — the important one

`supabase/migrations/` holds **21 files**. The project's migration history holds **5**:

| In the history | Matches repo file |
| :--- | :--- |
| `20261129162129` | `service_page_content_refresh` (repo file is `20261129210000`) |
| `20261129162322` | `service_page_content_overrides` (repo `20261129223000`) |
| `20261203192301` | `white_paper_article_body` (repo `20261204120000`) |
| `20261203204512` | `close_unused_api_access` (repo `20261204200000`) |
| `20261208160026` | `managed_it_landing_page` (repo `20261208150000`) |

The timestamps differ from the file names, because these were pasted into the dashboard SQL editor
rather than run by `supabase db push` — so nothing in the history maps to a file name exactly, and
**the history cannot be trusted as a checklist**. Verify by effect, not by name.

`20261214120000_seo_aeo_followups.sql` is **not in the history and has not been applied.** Verified
by reading the guarded target value back:

```sql
select seo_title from public.insights
where slug = 'ifsca-cert-in-advisory-compliance-requirements-2026';
-- live: 'IFSCA CERT-In Compliance: Dec 2026 Requirements'   (the OLD string, i.e. the migration's guard value)
-- file would set: 'IFSCA CERT-In Advisory: 25 December 2026 Deadline'
```

The file's own header says to deploy the reading code first (`app/insights/[slug]/page.tsx`); that
code is in `main` and is deployed. The dependency order is satisfied. It is guarded and re-runnable,
and `supabase/rollback/12-seo-aeo-followups-rollback.sql` reverses it. Its one caveat is recorded in
`notes/build-log.md` (14 December): the added IFSCA sentence about paragraph 5 was written from the
circular as reproduced by TaxGuru, because `ifsca.gov.in` could not be opened from the sandbox —
compare it against the circular before applying.

### Auth configuration

Site URL `https://www.infeara.com`. Email sign-in on, phone off, no OAuth providers, anonymous users
off. `jwt_exp` 3600 s, refresh-token rotation on, `mailer_autoconfirm` false, `security_refresh_token_reuse_interval` 10.
Redirect allow-list: the two production CMS routes plus the project's own `*.vercel.app` hosts
(the `infearawebsite-*-vignesh-m-gits-projects.vercel.app` wildcards) — the *current* project, so
these are leftovers of today's re-platform and no longer needed for previews (see §4).

Points to review, all consistent with an admin-only CMS rather than with a bug:

- `disable_signup: false`. Public sign-up is open; the `on_auth_user_created` trigger gives every
  such account the `pending` role, which the README documents as "no access". Defensible as-is.
- `password_min_length: 6`. The CMS reset page enforces 12 in its own form (`lib/admin`), but the
  database will accept a 6-character password created any other way. The lowest-friction hardening
  available on this project.
- `mfa_totp_enroll/verify_enabled: true`, but nothing in the CMS is known to require it.

### API keys (names only)

| Key | Type | State |
| :--- | :--- | :--- |
| `default` | publishable (`sb_publishable_…`) | Created 28 Nov with the project. |
| `default` | secret | Created 28 Nov. |
| `vercel_production` | secret | Created 28 Nov 20:53 UTC, described as "Used only by the Infeara website on Vercel (staff invitations)". **Ready to paste; Vercel has no variable holding it.** |
| `anon` | legacy | **Still enabled.** |
| `service_role` | legacy | **Still enabled.** |

`notes/supabase-mumbai-migration.md` step 2 says to disable the legacy keys *after* step 1, and warns
the legacy `service_role` key appeared in the working session that did the move, so it must be treated
as exposed. Both steps are still outstanding: the secret key was never added to Vercel, so the legacy
keys were never safe to switch off. They are still live 3+ weeks later.

## 4. Vercel (`infeara_website`)

Framework `nextjs`, plan **hobby**, Node **26.x**, bundler turbopack, `buildCommand`/`installCommand`/
`outputDirectory` all unset (auto-detected), `rootDirectory` unset. Function regions
`["bom1"]` — matches `vercel.json` and `notes/hosting-region.md`. Build machine `fixed/basic`.
`sourceless: true` on the Git link, production branch `main`, `gitComments.onPullRequest` on.
SSO protection: **`all_except_custom_domains`**. Protected sourcemaps on. Web Analytics enabled
(28 Nov/19 Dec), Speed Insights enabled but `hasData: false`. Deployment retention 30 days,
`deploymentsToKeep: 10`. OIDC team-issuer tokens on.

Production deployment history is 4 records, all `READY`, all from today (import 12:47, two redeploys,
and `dpl_FGMoDeTwMBMcpJSEGMuwhiXus1cr` at 14:24 for `aa7e495`). So this project is a fresh
re-platform, and `main` is currently live.

### Environment variables — five exist, seven are expected

| Variable | In Vercel | Read by the code | Note |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes, encrypted, **Production only** | `lib/supabase/config.ts` | |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes, encrypted, **Production only** | `lib/supabase/config.ts` → `SUPABASE_PUBLISHABLE_KEY` | This is the one the app actually reads. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes, encrypted, **Production only** | **nothing** | No file in `app/`, `lib/` or `components/` references it. Dead variable. |
| `NEXT_PUBLIC_GA4_ID` | yes, encrypted, **Production only** | `lib/analytics/ga4.ts` | Intentionally Production-only: previews must not track. |
| `GA4_PROPERTY_ID` | yes, **Sensitive** | `lib/analytics/ga4.ts` | |
| `SUPABASE_SERVICE_ROLE_KEY` | **absent** | `lib/supabase/admin.ts` | Known open item (README §Hosting region, migration note step 1). `/admin/users` *Create account* and *Send invitation* report the missing key. |
| `GA4_SERVICE_ACCOUNT_JSON` | **absent** | `lib/analytics/ga4.ts` | With `GA4_PROPERTY_ID` present the pair is half-done: the Overview shows its setup card instead of visitor numbers. |
| `SITE_URL` | **absent** | `lib/site.ts`, `lib/admin/user-actions.ts` | See below. |
| `SITE_INDEXABLE` | absent | `lib/seo/indexing.ts` | Correct. Absent = open in production, closed on previews. |

**The `SITE_URL` gap is a trap, not a cosmetic one.** `lib/site.ts` defaults it to
`https://www.infeara.com`, so canonicals, the sitemap, OG and JSON-LD are right. But
`lib/admin/user-actions.ts:137` does not use that constant — it repeats the read with a different
fallback:

```ts
const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";   // invitation redirectTo
```

Today that is unreachable, because the same action stops earlier on the missing service key. The moment
someone follows migration note step 1 and adds `SUPABASE_SERVICE_ROLE_KEY` *without* `SITE_URL`,
invitations start silently sending `http://localhost:3000/admin/accept-invite` — an address that is
also not in Supabase's redirect allow-list. Do both together, or point this line at `@/lib/site`.

**Everything is Production-only.** No variable targets `preview`. Combined with SSO protection, a
preview deployment renders the checked-in seed fallback and the CMS setup notice, so nothing about the
database-backed behaviour (sub-services, blogs, careers, leads) can be reviewed on a PR preview. That
is a deliberate-looking consequence of a public-by-design key: `NEXT_PUBLIC_SUPABASE_ANON_KEY` is
safe in a browser and RLS protects the data, so adding it to `preview` is a free win if preview
review of the CMS is wanted. `NEXT_PUBLIC_GA4_ID` should stay Production-only, as its comment says.

### Domains — one resolves, one does not

| Host | Vercel record | DNS observed 19 Dec 14:40 UTC | Verdict |
| :--- | :--- | :--- | :--- |
| `infeara.com` (apex) | assigned, `redirect → www.infeara.com`, **308**, verified | A `216.198.79.1` (a Vercel address). `misconfigured: false`, `accepted_challenges: ["http-01"]`, but **`ipStatus: "required-change"`** and Vercel recommends A `76.76.21.21`. NS `ns1/ns2.dns-parking.com` (Hostinger). | Works. Flagged by Vercel for an address change. |
| `www.infeara.com` | assigned to the project, verified, no redirect | **Resolved 19 Dec, after 15:05 UTC:** `www.infeara.com` → `216.198.79.65`, `64.29.17.65`. Vercel now reports `misconfigured: false`, CNAME `db3b1662e49da6d7.vercel-dns-017.com`, `configured_by: "http"`, `accepted_challenges: ["http-01"]`, `conflicts: []`. | **Fixed by the owner (was NXDOMAIN: `misconfigured: true`, `aValues: []`, `cnames: []`, `ipStatus: null`).** |

The whole site is addressed as `https://www.infeara.com` — canonicals, `og:url`, the sitemap,
`robots.txt`'s `Sitemap:` line, `/llms.txt`, Supabase's Site URL and IndexNow submissions all use it
(`lib/site.ts`, `app/robots.ts`, `app/sitemap.ts`). And the apex 308-redirects visitors to it. So the
canonical host is currently unreachable: `infeara.com` → redirect → a name that does not exist, and
every search listing and backlink to `www` goes nowhere. `notes/seo-audit.md` and `notes/seo-audit`
both list "the DNS change for the bare `infeara.com`" as the owner's; the record that went missing is
the `www` one, at the registrar (Hostinger), not at Vercel.

**Done 19 December, by the owner.** A `www` CNAME was added and checked end to end: the name resolves,
Vercel reports the domain configured, and `https://www.infeara.com/` serves the live homepage (title
"Managed IT & Cybersecurity Services in Chennai — Infeara", images and cards rendering). Two notes for
the record:

- The record the owner added is a **project-specific** Vercel target
  (`db3b1662e49da6d7.vercel-dns-017.com`), not the generic `cname.vercel-dns.com` Vercel recommends.
  Both are valid; the specific one is bound to *this* project, so if the project is ever deleted and
  recreated the same trap reappears. Worth knowing, not worth changing now.
- Vercel still shows `ipStatus: "required-change"` and recommends `76.76.21.21` while the live records
  are `216.198.79.x` / `64.29.17.x`. Both sets serve today. Leave it until the dashboard's DNS panel
  says `needs fix`, not merely `required-change`.

Deliberately not concluded: the apex `required-change` may be Vercel preferring its older published
address over `216.198.79.1`, which is a current Vercel anycast address and is serving today. Confirm
in the dashboard's DNS panel before changing a record that works.

One consequence of the re-platform: `next.config.ts` 301s the host `infeara-live\.vercel\.app` to
`www.infeara.com`, but that project's default host is now
`infearawebsite-vignesh-m-gits-projects.vercel.app` / `infearawebsite-git-main-…`, which the rule does
not match. Those hosts are fronted by SSO protection, so a crawler meets a login wall rather than a
duplicate page — and because they serve a *production* deployment, `isIndexable()` returns open for
them (`VERCEL_ENV !== "preview"`). If SSO protection is ever switched off, the project's default
address starts serving an indexable copy of the site with canonicals pointing at a host that does not
resolve. The stale rule is worth replacing with the current one.

## 5. Local development state, measured today

- `npm ci` → 79 packages added, clean. `node_modules` is not in the snapshot; it was installed here.
- `npm run typecheck` → **clean**, also clean in CI.
- `npm run test:unit` → **488 tests, 486 pass, 2 fail**. Both failures are in the tests, not in the
  application, and both are deterministic on a clean checkout:
  1. `tests/api-access.test.mjs:238` — strips the checkout directory with
     `file.replace(/^.*\/infeara_live\//, "")`, a hardcoded assumption that the clone lives in a
     folder named `infeara_live`. This clone is `Infeara_website`, so absolute paths survive into the
     assertion and the compare fails. The finding it protects is correct: the anon client is used in
     exactly `app/api/contact/route.ts` and `lib/content/queries.ts`. Any machine with a different
     directory name fails, including GitHub Actions.
  2. `tests/seo-audit-fixes.test.mjs:875` — reads
     `supabase/apply/08-service-page-content-refresh.sql`, which does not exist.
     `scripts/make-apply-blobs.mjs:80` generates it, and `.gitignore:26` (`supabase/apply/*`) keeps it
     out with the rest of the generated wrappers; the allowlist names `08-careers.sql` but not this
     one. So the test demands a file git never carries. Note also the number collision — two different
     wrappers both want the `08-` prefix. **Confirmed:** running `node scripts/make-apply-blobs.mjs`
     creates the wrapper (100 KB) and that failure disappears — the suite goes from 488/2 to 488/1.
     It is a packaging bug, not a content bug.
- **A trap for the next session:** `node_modules` is excluded from the sandbox snapshot, so it is gone
  at the start of a later turn while `supabase/apply/*.sql` survives. Running the suite without
  re-installing fails ~20 files at load with `Cannot find package 'typescript'` — which looks like
  catastrophic breakage and is nothing of the kind. `npm ci` first (11 s), then `npm run test:unit`.
- Node here is **v22.22.3**; CI is pinned to **Node 22**; Vercel runs **Node 26.x**. The version that
  serves production is the one nothing ever tests against.
- `npm run lint` does not run: `next lint` is gone in Next 16 and there is no ESLint configuration
  (recorded in `notes/build-log.md`, 14 December; still true).
- `AGENTS.md` is Next.js's own notice that this is not the Next.js of training data: read
  `node_modules/next/dist/docs/` before writing code. Visible confirmation: middleware has become
  `proxy.ts` with `export async function proxy(...)` and a `/admin/:path*` matcher.
- `.mcp.json` configures the Playwright MCP server; `npx playwright install chromium` is still needed
  before `npm run test:e2e`.

## 6. Standing constraints to respect when editing

These come from the notes and are enforced by tests; they are not style preferences.

1. **Never claim an office.** Infeara is a virtual company, hybrid delivery, Chennai as operating base.
   `npm run test:http` fails on "our office", "headquartered", "visit our premises".
2. **Never invent a client, figure, certification, review or ranking.** Representative case studies
   name no client and carry no numbers; a client case study needs written approval enforced in the
   database. Only published standards context is allowed (PCI DSS v4.0.1 11.3/11.4, ISO/IEC
   27001:2022 A8.8/8.29/5.30, CERT-In empanelment of auditors). RBI is not mentioned because it was
   never verified.
3. **`vercel.json` must stay exactly `["bom1"]`**, and no route may set its own region or the edge
   runtime (`tests/hosting-region.test.mjs`; a second region fails the Hobby deployment).
4. **The database wins over the code seed.** Once a table exists, an empty or unpublished row is
   genuinely absent — the seed is used only when Supabase is unconfigured or a read fails. Do not
   "fix" a missing page by editing seed files; run the guarded migration or publish in the CMS.
5. **Do not edit an already-applied migration or seed file.** Later wording goes in
   `lib/content/copy-refresh.ts` plus a regenerated guarded migration
   (`scripts/generate-copy-refresh-migration.mjs`, then `scripts/make-apply-blobs.mjs`); a page an
   editor touched in the CMS must be skipped by the guard.
6. **Deploy the code first, then run the migration.** Merging does not change the database, and a
   migration does not tell Bing — IndexNow fires from an admin save, not from SQL
   (`notes/indexnow.md`).
7. **Keep `SITE_INDEXABLE` out of Vercel's production variables.** Absent is "open in production,
   closed on previews"; any other value closes the whole site.
8. Slugs are frozen once published; one page per keyword (`tests/blog-directory.test.mjs`); budgets in
   `lib/seo/limits.ts` — 50 characters of editable title, 160 for a description; build page metadata
   through `pageMetadata()` or `og:site_name` and `og:locale` silently disappear.
9. Keep generated/large artefacts out of git per `.gitignore` (`supabase/apply/*` except the named
   ones, `notes/lighthouse/*.json`).

## 7. What is outstanding, in the order it should be done

| # | Item | Evidence | Who |
| :--- | :--- | :--- | :--- |
| 1 | ~~Restore the `www.infeara.com` DNS record~~ **DONE 19 Dec by the owner** — name resolves, Vercel reports configured, `https://www.infeara.com/` serves the live site. | See §4 | Owner ✅ |
| 2 | **Add `SITE_URL=https://www.infeara.com` and `SUPABASE_SERVICE_ROLE_KEY` (Sensitive) to Vercel production together, then redeploy.** Fixes invitations before they can send a localhost link. | Both absent from Vercel; `user-actions.ts:137` fallback | Owner (dashboard) |
| 3 | **Disable the legacy `anon` and `service_role` keys** — the legacy `service_role` is treated as exposed since 28 November. Blocked on #2. | Both still enabled in `list_api_keys` | Owner |
| 4 | **Apply `supabase/migrations/20261214120000_seo_aeo_followups.sql`** (after comparing the IFSCA paragraph against the circular). | Old `seo_title` read back live; not in history | Agent can do, on approval |
| 5 | **Make CI green**, two lines: drop the hardcoded `/infeara_live/` prefix strip in `tests/api-access.test.mjs:241`, and allowlist + commit `supabase/apply/08-service-page-content-refresh.sql` (settling the `08-` collision). Both explained in §8. | Actions run 50498516238 failed at `Unit tests`; locally 488/2, and 488/1 once the wrapper is generated | Agent can do, on approval |
| 6 | Add `GA4_SERVICE_ACCOUNT_JSON` (Sensitive) so the Overview's visitor numbers work; `GA4_PROPERTY_ID` is already there. | Half-configured pair | Owner |
| 7 | Set up SMTP and the `{{ .SiteURL }}/admin/reset-password#token_hash=…` template. Without SMTP no invitation or reset mail arrives — so #2 alone does not finish invitations. | Migration note step 3 | Owner |
| 8 | Plan backups; the free plan has none, no old project survives, and a free project pauses after ~a week idle. | Migration note step 4 | Owner |
| 9 | Housekeeping: delete the dead `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; widen the Supabase redirect allow-list and the `vercel.app` 301 rule to the current host or drop them; raise `password_min_length` above 6; add the Vercel Analytics paragraph to the cookie policy in `/admin/legal` (`notes/build-log.md`, 29 November). | §3, §4 above | Owner / agent on approval |

The owner-side list in the README is unchanged and still open: street address, phone, published
mailbox, named authors, registered legal name and the Srivilliputhur entity's relationship, LinkedIn /
GitHub / Business Profile for `sameAs`, Search Console and Bing accounts, and the one person who signs
off published claims (`concepts_brief.md`: the only open item before day one).

---

## 8. What `supabase/apply/08-service-page-content-refresh.sql` actually holds

Read together with §5, because this file is the one that makes a test fail on a clean clone.

### It is a wrapper, not content

The file has no editorial SQL in it. What `scripts/make-apply-blobs.mjs` emits is one statement:

```sql
-- service-page editorial refresh: 24 service and focused-service pages - generated from
-- supabase/migrations/20261129210000_service_page_content_refresh.sql by scripts/make-apply-blobs.mjs.
-- Do not edit. Paste the whole file into the Supabase SQL editor and press Run.
-- One statement, so the editor cannot split it. Regenerate after changing the source.
do $$
begin
  execute convert_from(decode('LS0gR2VuZXJhdGVkIGJ5IHNjcmlwdHMv…', 'base64'), 'utf8');
end $$;
```

The base64 decodes to the migration verbatim, 100 KB of it. The reason is in the README: the dashboard
SQL editor splits a pasted script on semicolons and was cutting a `create policy … for update …`
statement in half, reporting `syntax error at or near "for"`. One `do $$ … $$` block cannot be split.
So **to read what it does, read the source migration** —
`supabase/migrations/20261129210000_service_page_content_refresh.sql`, 372 lines, itself generated by
`scripts/generate-service-page-refresh-migration.mjs` and marked "do not edit by hand".

### The real content, in one pass over 24 pages

"Proof page for the refresh of the service-page content." An evidence-led second editorial pass over
the **9 `services` rows and 15 `sub_services` rows** that were still on their seeded wording. Per page
it writes exactly four things, and nothing else:

| Column | What changes |
| :--- | :--- |
| `summary` | Rewritten, keyword-led one-liner (this is the text the service cards and `/services` show). |
| `intro` | Rewritten as an intent-led paragraph: what Infeara helps with, what the scope can include, how work starts, what the output is, and the Chennai/remote-plus-onsite delivery line. |
| `seo_description` | Rewritten to fit the 160-character budget in `lib/seo/limits.ts`. |
| `faqs` | **Appended**, never replaced: `coalesce(faqs, '[]'::jsonb) || '[…]'`. 48 new questions in total, 2 per page. |

It does **not** touch `seo_title` — that is script 07 (`20261121120000_seo_audit_copy.sql`, the
"… in Chennai, India" titles). Verified: the file sets `summary`, `intro`, `seo_description` and `faqs`
24 times each, and `seo_title` zero times.

### The guard, which is the whole design

Each `UPDATE` is one statement ending in four conditions, and all four must hold:

```sql
where slug = 'cybersecurity'
  and status = 'published'
  and summary = 'Four focused services for assessing vulnerabilities, testing defenses, …'
  and intro   = 'Cybersecurity brings together preventive assessment and practical response. …'
  and seo_description = 'Cybersecurity services for vulnerability assessment, penetration testing, …'
```

Those three literals are the **original seeded values**. If an editor has changed any of the three in
the CMS, the `where` matches no row, `get diagnostics changed = row_count` reports 0, and the page's
path is pushed into a `skipped text[]` array with the message *"editorial content changed or already
refreshed"*. So the script can never roll back a human edit, and running it twice changes nothing on
the second run. There are 24 such skip lines — one per page. At the end:

```sql
if cardinality(skipped) > 0 then
  raise notice 'Left unchanged (admin-edited or already refreshed): %', array_to_string(skipped, ', ');
end if;
```

The block opens by refusing to run at all if the tables are missing
(`raise exception 'Run the service and resource-module schema migrations before this content migration.'`),
and because a `do $$ … $$` block is one implicit transaction, any `raise exception` inside it leaves
the database exactly as it was.

### One consequence worth knowing

Before the updates the block runs, conditionally:

```sql
if audit_services    then alter table public.services    disable trigger c_audit; end if;
if audit_sub_services then alter table public.sub_services disable trigger c_audit; end if;
```

…and re-enables both at the end. That is deliberate — a scripted bulk rewrite is not a staff edit, so
it should not appear in the CMS audit trail as one. **The side effect is that this refresh of 24 pages
left no `audit_log` rows**, and the pre-refresh wording is therefore *not* recoverable from the audit
log the way a CMS edit's would be. The recovery path is the rollback file:
`supabase/rollback/08-service-page-content-refresh-rollback.sql` (437 lines, same guard style, writes
the seeded text back).

### Why there is a 09 to go with it

`20261129223000_service_page_content_overrides.sql` (109 lines) exists because 08's guards assume the
live row still equals the seed — and for six pages it didn't. That script targets those **6 `services`
rows** whose live CMS text already differed, guards against *the CMS snapshot read at the time it was
prepared* instead of against the seed, and appends only the two FAQs for each page. So 08 and 09 are a
pair: 08 refreshes what was untouched, 9 refreshes what had been hand-edited.

### Status, and the fix this note recommends

- **Applied to the live project.** It is in the migration history as `20261129162129`
  (`service_page_content_refresh_20261129210000`), and verified by effect: `cybersecurity` carries the
  new summary and 5 FAQs, and the live homepage renders exactly that new copy.
- **The file itself is absent from git**, which is what breaks
  `tests/seo-audit-fixes.test.mjs:875` on a clean clone. `.gitignore` line 26 ignores
  `supabase/apply/*` and the allowlist then re-includes exactly `03, 04, 05, 06, 07, 08-careers, 09` —
  every committed wrapper except this one. Only `01-schema`, `02-seed` and
  `08-service-page-content-refresh` stay out.
- **The `08-` prefix is used twice** — `08-careers.sql` and `08-service-page-content-refresh.sql` come
  from different source migrations and collide. It is only a filename ordering convention (both are
  self-contained), so it is a naming untangle, not a correctness bug.
- **Recommended fix**, in the repo's own spirit ("the notes … are committed so they can be copied from
  GitHub"): add `!supabase/apply/08-service-page-content-refresh.sql` to `.gitignore` and commit the
  generated wrapper — the allowlisted `05-resource-modules.sql` is already 105 KB, so the size
  precedent exists. Then CI needs only the second one-line change (the `infeara_live/` strip in
  `tests/api-access.test.mjs:241`) to go green. Not done here: no code was changed while writing this.

---

## 9. Drafted 19 Dec: the CVE Records insight

`notes/cve-records-insight-draft.md` holds a CMS-ready draft (**not** in the database, not published —
Supabase and Vercel were off when it was written). Slug `cve-records-2026-what-the-numbers-mean`,
category `Cybersecurity & Compliance`, 7 sections, ~1,250 words.

Figures come from `https://www.cve.org/About/Metrics`, retrieved 19 December 2026: 72,812 published
records in Q1–Q3 2026 against 48,244 for all of 2025; Q3 2026 = 36,962; 105,782 reserved IDs in 2026;
CNA-LR share 50% (2017) → 5% (2026); 586 CNAs from 45 countries; 314 CNAs on the Enrichment Recognition
List of 7 December 2026 (98% CVSS+CWE criterion, monthly since 2 June 2025). Ratios were computed here
and are labelled as ours. The guide states plainly that the page gives **no cause** for the Q3 step.

Budgets checked: `seo_title` 46/50, `seo_description` 145/160, title 42 chars (53 with the site suffix).
Slug passes the table's `^[a-z0-9]+(-[a-z0-9]+)*$` check. All six internal link targets exist
(`/approach`, `/contact`, `/services/cybersecurity`, `/services/cybersecurity/vulnerability-assessment`,
and the two live guide slugs). To publish: Admin → Insights → New, then paste the seven sections; a new
insight slug needs no deploy, and saving fires the IndexNow announcement.

---

## 10. The CVE insight was created in the live CMS — 19 December 2026

`public.insights` now holds a sixth row: slug `cve-records-2026-what-the-numbers-mean`, category
`Cybersecurity & Compliance`, 7 sections / 29 paragraphs / ~1,258 words, `status='published'`.
It is live at `https://www.infeara.com/insights/cve-records-2026-what-the-numbers-mean`, with the
`seo_title` in the tab, the auto-generated share card at
`/og/insights/cve-records-2026-what-the-numbers-mean.png`, internal links resolving, external links
opening in a new tab, and the bullets rendering as a list. Nothing in the repository changed to make
this happen — new insight slugs need no deploy, which is exactly what the README claims.

Written with `jsonb_build_object`/`jsonb_build_array` from the draft file (converted to typographic
quotes first), so the statement contained no backslashes and no double quotes to corrupt in transit.
Verified after the write by reading the row back: figures `72,812`, `36,962`, `105,782`, `314 CNAs`,
the em dashes, the curly quotes and the `/services/cybersecurity/vulnerability-assessment` link all
present. `on conflict (slug) do nothing` was used because the slug must stay unique.

### A date problem, and the correction to my own first reading

The insert used `now()` for `published_at`, and the row came back as **2027-01-01** — which the live
page then printed in its byline as "1 January 2027". Setting `published_at` explicitly to
`2026-12-19 10:00+00` (15:30 IST, the Indian calendar day it went live) fixed the stored value; the
byline follows once the 5-minute ISR cache turns over, and immediately if the row is saved from the CMS.

**What the clock evidence actually says — I first called this "your database's clock is wrong", and
that was too strong:**

| Source | Reads |
| :--- | :--- |
| GitHub API (repo created, PR #1 merged) | 2026-12-19 |
| Vercel API (project created, latest production deploy) | 2026-12-19 (epoch `1797690348006` = 14:25:48Z) |
| This session's stated date | 2026-12-19 |
| The sandbox VM's own OS clock | 2027-01-01 |
| Postgres `now()` on `infeara-mumbai` | 2027-01-01 |

Two external services and the session agree on 19 December 2026; the sandbox and the database agree on
1 January 2027, with the same time of day to the minute. From here I cannot tell whether the Supabase
host's clock is genuinely 13 days ahead or whether the SQL in this environment reaches Postgres with a
skewed statement timestamp. **What is not in doubt: this row no longer depends on `now()`.**

**Worth checking on the owner's side, because the same code path is used by real publishing:** any
content saved from the CMS with an empty publish date is dated by `now()`
(`notes/…`, "a post published with no date is dated the moment it is published"), and scheduled
publishing compares `published_at` against `now()` in RLS. If the database clock really is ahead,
every future-dated post goes live early and every new byline says 2027. The one-line test, using the
procedure in `notes/build-log.md` (28 November): submit a test enquiry through the live contact form
and read back its `leads.created_at`. If it says 19 December 2026, the clock is fine and this was
purely the tooling's session; if it says 1 January 2027, it is the database and it needs raising with
Supabase support. Then delete the test lead so the Overview counts stay honest.

### The page is live; two derived listings had not caught up

Checked about 15 minutes after publishing:

| Surface | Result |
| :--- | :--- |
| `/insights/cve-records-2026-what-the-numbers-mean` | **Live.** Renders all 7 sections, bullets as a list, internal links same-tab, external links "opens in a new tab", tab title from `seo_title`, share card at `/og/insights/<slug>.png`. Byline corrected to **19 December 2026**. |
| `/insights` | **Updated.** Shows it as the *Featured guide* (newest `published_at`), so the anon RLS read sees the row. |
| `/sitemap.xml` | **Still 61 URLs without it**, and unchanged when fetched with a cache-busting query. |
| `/llms.txt` | **Still the 5 old guides**, in the same order. |

RLS is not the reason: `insights_public_read` is
`status = 'published' and (published_at is null or published_at <= now())` for `{anon, authenticated}`,
and the row satisfies it (which is exactly why `/insights` shows it). So the two route handlers were
either served from a CDN or fetch-layer cache, or their ISR is not turning over. Open `sitemap.xml` in a
browser to tell the two apart: if the new URL is missing there too, it is the app, not the proxy.

**A related gap found while checking this.** Every other content module revalidates the sitemap when it
is saved — `resource-actions.ts:98` (sub-services), `:183` (blogs), `:256` (case studies), `:325`
(white papers), `career-actions.ts:34`. The **insights** save does not:
`lib/admin/content-actions.ts:237` passes only `/`, `/insights` and `/insights/<slug>`. The README says
"the sitemap is rebuilt every five minutes *and whenever an editor saves*", which is true for a blog
post and only half true for a guide. One line to add: `"/sitemap.xml"` to that array (and to `:205`
and `:248`, the SEO-only save and the delete).

**Also not done by this method, by design:** a direct SQL write calls no `revalidatePath` and no
`announceChange`, so Bing has not been told about the new page. Saving the row once in the CMS does
both at once.

## 11. Pictures: one photograph, one place; Technical Resources bands (2 January 2027)

Two related asks from the owner: the same picture appears on far too many pages, and the
Technical resources pages should stop showing a photograph in a split and put it **between**
the content, in landscape.

### What the audit found

`lib/site-images.ts` resolved **88 placements from 32 photographs**. Six images carried 61 of
the placements: `client-meeting` 15, `runbook-desk` 13, `operations-centre` 11, `server-room` 8,
`banking-office` 8, `network-cabinet` 6. Two pages showed the same photograph **twice on
themselves**, because a schematic label pointed at the hero photo: `/about` (hero seed 4 and
"Company structure") and `/careers` (hero seed 8 and "Hiring process"), both `client-meeting.jpg`.
`public/site` holds 72 files but only ~49 distinct subjects; the 17 unreferenced ones are format
variants of subjects already in use (`cloud-ai-data.jpg` beside `cloud-ai-data.webp`), not new
photography — so widening the rule could not be done by redeploying existing files.

Owner's decisions: **unique within each page** (not site-wide), **new photoreal photographs** are
allowed, and the layout change covers **section pages and article pages**.

### The two rules now in the code

1. **`contentBands` in `lib/site-images.ts`** maps one picture to one place. The key is the page
   path (`/insights`) for a section page, or the slug (`cve-records-2026-what-the-numbers-mean`)
   for an article. `bandImage(key)` returns `null` for an unknown key — deliberately **no hashed
   fallback**, because `pick()` over the seed is what put the same six photographs everywhere. A
   page with no entry renders no picture, exactly as a white paper with no entry in
   `white-paper-presentation.ts` is laid out without one.
2. **`bandSplit(sectionCount)`** decides where the picture falls in an article: the middle, never
   after the first section, never after the last. One rule for guides, posts, case studies and
   papers. `bandSplit(11) = 6`, `bandSplit(7) = 4`, `bandSplit(4) = 2`.

`components/site/ContentBand.tsx` is the one renderer: `PhotoFrame` at `layout="wide"` (56.25%,
the 16:9 the files are made at, so nothing is cropped), full shell width, its own `sizes` hint —
the old sidebar figures were asking for a 40vw image at 80rem wide. It owns no vertical margin;
the page decides spacing, so a band never gets two sources of it.

### What changed on each page

| Page | Was | Now |
| :--- | :--- | :--- |
| `/insights` | hero split (`server-room`) + featured split (`operations-centre`) | hero text only; one band between the featured guide and the library |
| `/blogs` | hero split (`banking-office`) + featured split (post seed) | hero text only; one band between the latest post and the rest |
| `/case-studies` | hero split (`network-cabinet`) + "Evidence loop" beside text + seed 91 beside text — **`client-meeting.jpg` twice** | hero text only; one band between the engagements and the policy |
| `/white-papers` | no photo except the paper's own cover | one band between the papers and the shorter reads |
| `/insights/[slug]` | two columns: body + `<aside>` with a **portrait** figure and a square schematic | one column, band after the middle section; the guide's own picture is now also its share-card image (`band?.src ?? figureImage(51 + readingMinutes)`) |
| `/blogs/[slug]` | body + `<aside>` portrait figure | one column, band after the middle section |
| `/case-studies/[slug]` | two columns, no picture | one column; band between "What we did" and "Change in state"; the note that was in the aside follows the study |
| `/white-papers/[slug]` | drawn `ProcessFigure` after a section | same, plus a band after the middle section using `bandSplit` |

Also `/about` and `/careers`: `schematicLabels` "Company structure" → `operations-centre`,
"Hiring process" → `banking-office`. A static pass over every `app/**` and `components/**` source
now reports **0 pages that show the same photograph twice**.

### `tests/image-placement.test.mjs` (new, 11 tests, added to `npm run test:unit`)

Compiles `lib/site-images.ts` the way `white-paper-layout.test.mjs` does and holds: no two band
keys share a file; every band file exists and is landscape at 16:9 (JPEG start-of-frame parsed in
pure JS, no `sharp`); `bandImage` has no `pick()` fallback; `bandSplit` lands in the middle; each
Technical resources page renders exactly one band and asks for it by its own path or slug; the
section pages no longer pass `image={figureImage(` to `PageHero`; the article pages have no
`layout="portrait"` and no `<aside>`; and the two `/about`–`/careers` schematic labels must never
again equal their hero photo.

`BANDS_PER_PAGE` in the test names the expected number of bands per page, so adding a second
picture to a page has to be a decision rather than an accident. `npm run typecheck` clean.
`npm run test:unit` **499 / 498 / 1** — the one failure is the known
`tests/api-access.test.mjs:238`, which hardcodes `replace(/^.*\/infeara_live\//, "")` and so
compares absolute paths in this checkout. Regenerate the gitignored `supabase/apply/*` blobs with
`node scripts/make-apply-blobs.mjs` first, or a second failure appears.

### Twenty photographs made, every placement wired

`public/site/bands/` holds 20 files, all 1672x941 (16:9), 121-234 KB each, ~3.5 MB in total. Shot
to match the library: documentary, Indian professionals, cool blue-teal with one coral accent, no
logos, no readable text on screens or paper (checked by eye on the two most text-prone: the
evidence pack, which shows four documents with a signature but no legible writing, and the process
map on glass, which draws boxes and a stick figure rather than words).

| key | file |
| :--- | :--- |
| `/insights`, `/blogs`, `/case-studies`, `/white-papers` | `resources-guides`, `resources-notes`, `resources-case-evidence`, `resources-paper-review` |
| `/case-studies#policy`, `/case-studies#baseline` | `resources-evidence-loop`, `resources-baseline-audit` |
| `cve-records-2026-what-the-numbers-mean` | `guide-cve-records` |
| `ifsca-cert-in-advisory-compliance-requirements-2026` | `guide-ifsca-compliance` |
| `ai-driven-agentic-attacks-business-payment-security` | `guide-agentic-attacks` |
| `what-managed-it-actually-covers` | `guide-managed-it-cover` |
| `three-questions-before-a-cloud-migration` | `guide-cloud-migration` |
| `a-backup-is-not-a-recovery-plan` | `guide-recovery-test` |
| `top-10-managed-it-services-companies-in-chennai` | `post-chennai-it-companies` |
| `vulnerability-scan-or-penetration-test` | `post-scan-versus-test` |
| `before-you-automate-with-ai-choose-the-process` | `post-process-before-ai` |
| `website-web-app-or-mobile-app-scoping-checklist` | `post-app-scoping` |
| `taking-over-an-undocumented-server-estate` | `case-undocumented-estate` |
| `separating-plant-and-office-networks` | `case-plant-segmentation` |
| `making-recovery-a-tested-capability` | `case-tested-recovery` |
| `it-outsourcing-strategic-guide-2027` | `paper-outsourcing-handover` |

20 keys, 20 distinct files, none reused. A page that carries more than one band gives each its own
key with a fragment (`/case-studies#policy`), which is how the rule survives a second picture on
the same page. Nothing under `public/site/bands/` is gitignored (`git check-ignore` exits 1), so
the photographs travel with the branch.

Verified in the running app, not just in code:

```
/case-studies                     3 bands, interleaved H2 H2 H2 [BAND] H2 [BAND] H2 [BAND]
/blogs/vulnerability-scan-...     1 band, after section 02 of 4
/blogs/before-you-automate-...    1 band, after section 02
/case-studies/separating-plant-   1 band, between "What we did" and "Change in state"
```

`/case-studies` now carries three bands: the one between the engagements and the policy, the
evidence pack between the policy's promise and its list, and the baseline audit between the
closing paragraph and the assessment link. That restores the two pictures that were dropped, in the
new pattern instead of the old split.

### Two judgement calls the owner should overrule if wrong

- **The white paper's own cover stays in its split hero.** It is purpose-built artwork, colour
  matched to the hero band `#226192` with the people cut off on its bottom edge, and three tests
  in `tests/white-paper-layout.test.mjs` enforce that alignment. Moving it mid-paper would crop a
  4:3 cover at 80rem wide and fail those tests.
- **`/case-studies` keeps three bands, not the two old split photos.** The old "Evidence loop" and
  "Measured change" images both sat beside text and one duplicated the hero; they are back as bands
  of their own (`/case-studies#policy`, `/case-studies#baseline`) rather than restored to the split.

Not deployed: this is code in the branch only. `SITE_URL` is still absent from Vercel, so the
`/sitemap.xml` gap noted in §10 is also still open.
