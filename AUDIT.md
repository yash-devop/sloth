# AUDIT — Sloth (`4-email-triage-agent`)

Rules audited against `AGENTS.md`. Scope: every workspace in the Turborepo
(`apps/web`, `apps/server`, `apps/worker`, `packages/*`), source only
(`node_modules`, `generated`, `.next`, `dist` excluded).

**Verdict:** the server layering, naming, and safety rules are largely
respected. The violations cluster in three places — path aliases in
`apps/server`, lint coverage for `apps/worker`, and `@repo/ui` exporting its
internal `lib`. On top of that, three dead modules are still shipping and the
web app's prescribed data layer does not exist yet.

## At a glance

| Area | Status |
| --- | --- |
| kebab-case file/dir names | ✅ clean |
| `Type` suffix on declared types | ✅ clean |
| `_DATA` / `_META` constant naming | ✅ clean (one exception: `ErrorCodes`) |
| `is` / `has` boolean naming | ⚠️ 3 boolean props violate |
| Path aliases (`@/`, no `../`) | ❌ 28 in `apps/server`, 3 in `apps/web` |
| Server layering (`route → controller → service → lib`) | ✅ clean |
| `lib` must not import `modules` / prisma / `AppError` | ✅ clean (documented better-auth exception) |
| `@repo/ui` internal `lib` not exported | ❌ exported 3×, imported 13× |
| Cross-app contracts in a package | ✅ clean (`@repo/queue`, `@repo/schemas`) |
| No shared logic duplicated in an app | ❌ `apps/server/src/env.ts` |
| No `dangerouslySetInnerHTML` / `window.alert` | ✅ clean |
| TypeScript strictness / no `any` | ✅ clean |
| Quality gates: `lint` / `check-types` / `build` | ✅ pass |
| Quality gates: `test` | ❌ no runner wired up |
| Every workspace linted | ❌ `apps/worker` has no lint |

---

## P1 — Rule violations that will bite

### 1. `apps/server` violates the path-alias rule wholesale — 28 `../` imports

`AGENTS.md`: *"Never import across directories with relative paths (`../`,
`../../`). Only `./sibling` inside the same folder is allowed."*

Root cause is structural: `apps/server/tsconfig.json` declares **no `paths`**,
so there is no `@/` alias to use. The entire app imports across directories
relatively.

```
apps/server/src/modules/accounts/accounts.controller.ts:3   ../../lib/http
apps/server/src/modules/accounts/accounts.route.ts:3        ../../middlewares/validate.middleware
apps/server/src/modules/accounts/accounts.service.ts:3-5    ../../lib/better-auth/index.type
                                                            ../../lib/google-gmail/client
                                                            ../../middlewares/error.middleware
apps/server/src/modules/email/email-sync.service.ts:3-9     ../../lib/google-gmail/*
                                                            ../../middlewares/error.middleware
                                                            ../accounts/accounts.service
apps/server/src/modules/email/email-analysis.service.ts:2   ../../lib/queue/analysis.queue
apps/server/src/modules/email/email.service.ts:7,12         ../../middlewares/error.middleware, ../../types/email.type
apps/server/src/modules/triage/*.ts                         ../../lib/http, ../../middlewares/*, ../../types/*
apps/server/src/lib/google-gmail/sync.ts:2                  ../../types/email.type
apps/server/src/lib/google-gmail/parse-gmail-message.ts:2   ../../types/email.type
apps/server/src/lib/http/index.ts:6                         ../../types/http.type
apps/server/src/lib/better-auth/index.ts:5-7                ../../modules/accounts/accounts.service
                                                            ../../modules/email/email-sync.service
                                                            ../cors
apps/server/src/middlewares/*.ts                            ../lib/*
apps/server/src/types/http.type.ts:2                        ../constants/error-codes
```

28 import sites in total. Note the better-auth → `modules/*` import is
**allowed by the layering table**; only its syntax is wrong.

`apps/web` has the `@/` alias but still has 3 violations:

```
apps/web/components/inbox/inbox-mail-list.tsx:2      ../wrappers/equal-padding
apps/web/components/inbox/inbox-mail-row.tsx:21      ../wrappers/equal-padding
apps/web/components/sidebar/app-sidebar-header.tsx:2 ../icons
```

**Fix:** add `"paths": { "@/*": ["./src/*"] }` to `apps/server/tsconfig.json`
(esbuild honours tsconfig paths, and `tsup` already bundles with
`noExternal: [/^@repo\//]`), then rewrite the imports. Do it as one isolated
commit — it touches ~30 files and should stay reviewable.

### 2. `apps/worker` is completely unlinted

No `lint` script, no `eslint.config.js`, no `@repo/eslint-config`
devDependency. `pnpm lint` reports 8 tasks for 11 packages; worker is one of
the silent skips.

This is the only new code path (BullMQ worker, AI processor, retry
bookkeeping) with zero lint coverage — exactly what the gate exists to catch.

**Fix:** mirror `apps/server`: add `"lint": "eslint . --max-warnings 0"`, the
`@repo/eslint-config` devDependency, and `eslint.config.js`.

### 3. `@repo/ui` exports its internal `lib` — the exact thing the rules forbid

Rule: *"Do not export the `lib` or `hooks` folders from `package.json`; they
are internal. Co-locate hooks with the component that uses them and import via
`./sibling`."*

```jsonc
// packages/ui/package.json
"./cn": "./src/lib/utils.ts",
"./cva": "./src/lib/cva.ts",
"./motionVariants": "./src/lib/motion.ts",
```

13 consumer sites in `apps/web`: `@repo/ui/cn` ×12, `@repo/ui/cva` ×1
(`inbox-labels.tsx`, `inbox-briefing-strip.tsx`, `inbox-filter-tab.tsx`,
`inbox-mail-row.tsx`, `last-sync.tsx`, `mobile-tab-bar.tsx`,
`navbar.tsx`, `navbar-account-menu.tsx`, `sidebar/*`, `wrappers/*`).

This needs a **decision**, not just a fix: either the rule is too strict (a
`cn` helper is a legitimate public surface of a design system, in which case
expose it through the `"."` barrel and amend the rule), or the imports must
change.

`./motionVariants` is a defect either way: camelCase export key, and the key
does not name the exported symbol (`fadeBlurMotion`).

### 4. Both `components.json` files point at a non-existent alias

`apps/web/components.json` and `packages/ui/components.json` both set:

```jsonc
"utils": "@repo/ui/lib/utils"
```

`@repo/ui` has no `./lib/utils` export — the real entry is `./cn`. The next
`pnpm dlx shadcn@latest add` will emit imports that do not resolve.

Also, per `AGENTS.md` the shadcn config belongs in `packages/ui`;
`apps/web` should not carry its own copy.

### 5. `generate:component` is a broken script

```jsonc
// packages/ui/package.json
"generate:component": "turbo gen react-component"
```

There is no `turbo/generators/` directory anywhere in the repo. Running the
script fails immediately.

**Fix:** add the generator under `turbo/generators/config.ts`, or delete the
script.

---

## P2 — Dead code and naming drift

| Where | Problem |
| --- | --- |
| `apps/server/src/lib/nodemailer/` (3 files) | Entire module is dead: `sendEmail`, `verificationEmail`, `withFrontendCallback`, `MailType` have **zero** importers since better-auth dropped its verification flow. `nodemailer` is still a server dependency. |
| `apps/server/src/env.ts` | Unused, and re-declares `NODE_ENV` / `PORT` that `@repo/env` already owns — duplicated shared logic. Nothing imports it. |
| `packages/env/src/aws.ts`, `aws.type.ts`, `index.ts` | Unused. Server and worker import `/server-env` and `/worker-env` directly; the AWS schema and the root `"."` export have no consumers. |
| `apps/server/src/constants/error-codes.ts` | `ErrorCodes` is PascalCase for a literal collection; siblings use `EMAIL_PRIORITIES`, `EMAIL_CATEGORIES`. Should be `ERROR_CODES`. |
| `inbox-filter-tab.tsx:46,65` · `inbox-mail-row.tsx:70` · `page-wrapper.tsx:21` | Boolean props/flags without the required prefix: `active: boolean`, `selected: boolean`, `sticky?: boolean` → `isActive`, `isSelected`, `isSticky`. (Handlers such as `onSelectedChange` are correctly verb-first.) |
| `inbox-mail-row.tsx:26-31` | `PRIORITY_BADGE_META` re-declares `"Low" / "Medium" / "High" / "Urgent"`, which already exist in `EMAIL_PRIORITY_META` (`packages/schemas/src/common.ts`). Derive the label, keep only `variant` + `icon` local. |

Judgement call: `InboxMailType.unread` is a boolean domain field mirroring an
API field, not a local flag — probably leave it.

---

## P3 — Consistency

- **`T`-prefixed types remain** in `apps/server/src/types/http.type.ts`
  (`TErrorCodeType`, `TApiErrorType`, `TApiEnvelopeType`, `TApiResponseType`).
  They satisfy the `Type` suffix rule, but contradict the repo-wide no-`T`
  style applied to the email types in `b527684`. Pick one.
- **Wildcard package exports**: `packages/ai` and `packages/db` both declare
  `"./*": "./src/*.ts"`; every other package exports explicit subpaths. The
  wildcard permits arbitrary deep imports and bypasses the
  one-entry-per-component convention.
- **`packages/ui/eslint.config.mjs`** is the only `.mjs` config — every other
  workspace uses `eslint.config.js`, which is not in the tool-mandated
  exception list.
- **`page-wrapper.tsx` default-exports** `PageWrapper`
  (`import PageWrapper from ...`), while every other component is a named
  export.
- **`inbox-labels.tsx:2`** — `import { cva, VariantProps } from "@repo/ui/cva"`.
  `VariantProps` is type-only and needs the `type` modifier; lint misses it
  because `verbatimModuleSyntax` is off.

---

## What is clean

Worth recording, since this is a rules audit and most of it passes:

- **Naming.** Zero non-kebab-case source files. Every declared `type` /
  `interface` ends in `Type` or `Props`. Literal data all use the `_DATA`
  suffix (`INBOX_MAILS_DATA`, `NAVBAR_ITEMS_DATA`, `NAVBAR_ACCOUNTS_DATA`,
  `INBOX_FILTER_TABS_DATA`); lookup maps use `_META`.
- **Booleans.** Predicates follow `is` / `has`: `isReplyRequired`, `hasDeadline`,
  `isDecisionNeeded`, `isActivePath`, `isAllSelected`, `hasPartialSelection`,
  `isInvalidGrant`, `isAccessExpired`.
- **Server layering.** Routes import only middleware, controller, and
  `@repo/schemas`. Every controller is one service call plus one `okResponse`.
  No service touches `req`/`res`. `lib` reaches neither prisma nor `AppError`
  outside the documented better-auth exception, which is called out in
  `AGENTS.md`.
- **Safety.** No `dangerouslySetInnerHTML`, no `window.alert` / `window.confirm`,
  no `any`, no `@repo/*/src/` deep imports.
- **`@repo/ui` structure.** All 16 components follow folder + `index.ts` barrel
  + `package.json` subpath entry.
- **Secrets.** `.env`, `.env.local`, and variants are gitignored.

---

## The biggest divergence is missing, not broken

`apps/web` has **no data layer**. There is no `@tanstack/react-query`
dependency, no `lib/query/api/*`, no `lib/query/keys.ts`, and no `hooks/`
directory. Pages read `INBOX_MAILS_DATA` directly from
`features/inbox/inbox.mocks.ts`.

`AGENTS.md` specifies the whole contract — typed API calls, centralised query
keys, envelope unwrapping in the API layer, invalidation after mutations,
toasts instead of alerts. None of it exists yet. This is "not built" rather
than "built wrong", but it is where most of the prescribed architecture is
currently absent, and it is the prerequisite for the components-as-presentational
rule to mean anything.

---

## Suggested fix order

1. **Worker lint** + **`generate:component`** — small, closes a gate hole and a
   broken script.
2. **`apps/server` `@/` alias + import rewrite** — mechanical, ~30 files, one
   isolated commit.
3. **`components.json` alias fix** + decide the `@repo/ui/cn` export question.
4. **Dead code sweep** — `nodemailer` module + dependency,
   `apps/server/src/env.ts`, `packages/env/aws*`.
5. **Naming pass** — `ERROR_CODES`, `isActive` / `isSelected` / `isSticky`,
   `type VariantProps`, `PRIORITY_BADGE_META` deriving labels from
   `EMAIL_PRIORITY_META`.
6. **Web data layer** — TanStack Query + `lib/query/*` + `hooks/*`, then
   replace the mock imports.

## How this was checked

Read-only inspection of `HEAD` (`bdad816`):

- file-tree and filename scans for kebab-case compliance
- `grep` sweeps for `type` / `interface` declarations, boolean-returning
  exports, `../` imports, `dangerouslySetInnerHTML`, `window.alert|confirm`,
  `any`, `@repo/*/src/` deep imports, and `.mocks` imports
- per-workspace reads of `package.json` / `tsconfig.json` / `eslint.config.*` /
  `components.json`
- manual reads of every route, controller, and service in `apps/server`, and of
  `packages/ai`, `packages/schemas`, `packages/ui/src/lib`, and
  `apps/web/features/*`
- `pnpm lint`, `pnpm check-types`, `pnpm build` — all green; `pnpm test` has no
  script
