<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

# Sloth — Email Triage Agent

Sloth is an AI email triage agent. `apps/web` is the product app; shared code lives in `packages/*`. Do not modify the managed Turborepo block above.

## Repository layout

```
apps/web/      # product app — Next.js, port 3000
apps/server/   # Express API — route → controller → service → lib
apps/worker/   # BullMQ worker — processors → lib adapters
packages/ai                 # @repo/ai — provider abstraction + triage task
packages/db                 # @repo/db — Prisma 7 client + pg adapter
packages/env                # @repo/env — env resolution and schemas
packages/queue              # @repo/queue — queue names, job schemas, payload types
packages/schemas            # @repo/schemas — request/response zod schemas + API envelope
packages/ui                 # @repo/ui — shared React components
packages/eslint-config, packages/typescript-config
```

- Shared code goes in `packages/<kebab-name>` as `@repo/<kebab-name>` (the `packages/*` glob picks it up); new apps in `apps/<kebab-name>`.
- Never duplicate shared logic inside an app — extract it to a package.

## Toolchain

pnpm 11 · Node >= 24 · Turbo 2 · Next.js 16 · React 19 · TypeScript 7 · ESLint 10 · Prettier. Use pnpm only (no npm/yarn/bun). Run tasks from the repo root:

```sh
pnpm dev | build | lint | check-types | format
pnpm test            # not wired up yet — see Quality gates
pnpm exec turbo run <task> --filter=web
```

- Use `pnpm exec turbo` unless a global `turbo` is installed.
- `apps/server` builds with tsup into `dist/`; `@repo/db`, `@repo/env` and `@repo/schemas` are consumed as TypeScript source through their `exports` maps (no build step).
- Prisma lives in `packages/db`: `pnpm --filter @repo/db <script>` (config `prisma7.config.ts`).
- New tasks must be declared in `turbo.json` (`dependsOn`, `inputs`, `outputs`) before use; read the installed Turbo docs first.

## Naming

Files, directories, packages and apps are kebab-case: `email-list.tsx`, `use-triage-feed.ts`, `triage-rules.ts`. Only framework-mandated names may differ (`page.tsx`, `layout.tsx`, `route.ts`, `not-found.tsx`, `next.config.js`, `tsconfig.json`, `package.json`, `README.md`, `AGENTS.md`). Components are PascalCase symbols in kebab-case files (`EmailList` in `email-list.tsx`); hooks are `useEmailTriage` in `use-email-triage.ts`.

### Types: suffix with `Type`, derive don't copy

- Every alias and interface we declare ends in `Type`, never doubled: `TriageMailType`, `PropsType`, `EmailInputType` (not `EmailInputTypeType`). Applies to generics, unions and inferred types (`type EmailTriageCategoryType = z.infer<typeof emailTriageCategorySchema>`).
- Exceptions: global augmentations that must keep their target name (`interface Request` in `declare global`), third-party names we only import, Prisma-generated types under `packages/db/generated/`.
- Declare a type only when nothing already defines it: crosses HTTP or a process boundary → `@repo/schemas` as a zod schema plus `z.infer` (job payloads → `@repo/queue`); mirrors a table → derive at the use site (`Pick<Prisma.Email, "id" | "sender">`, `Prisma.EmailGetPayload<...>`), never restate the columns; used by one module → `<domain>.types.ts` beside its owner.
- No literal unions of enum values — import the generated type (`EmailTriageCategoryType`); a hand-written union drifts the moment the enum changes.
- File names carry exactly one role token: `email.route.ts`, `email.service.ts`, `email.types.ts` — never `email.service.type.ts`.

### Constant data and booleans

- Literal seed/mock/static collections are `SCREAMING_SNAKE_CASE` + `_DATA`: `NAVBAR_ITEMS_DATA`, `TRIAGE_MAILS_DATA`. Derived values (`defaultTriageFilter`), lookup maps (`*_META`) and schema constants (`EMAIL_TRIAGE_CATEGORIES`) keep their own convention — a computed collection never takes `_DATA`.
- Booleans start with `is`/`has`: `isReplyRequired`, `hasDeadline`, `isAllSelected`. Negations live in the expression (`!isReplyRequired(mail)`), never in the name, and the rule lives in the identifier, not the parameter (`isReplyRequired(mail)`, not `mailIsReplyRequired`). Handlers and toggles stay verb-first because they return nothing meaningful: `toggleAll`, `handleFilters`, `onCheckedChange`.

## `apps/web`: feature-first

Each product domain lives in exactly one feature folder; its UI, hooks, logic, state, types and mocks stay inside it.

```
apps/web/
├─ app/            # Next.js routes only — thin route files
├─ components/     # product-wide shell: icons/, toast/, wrappers/, theme-provider.tsx, theme-toggle.tsx
├─ features/<domain>/
│  ├─ components/  # single-surface: files + index.ts; multi-surface: <surface>/ + index.ts each
│  ├─ data/        # *.mocks.ts
│  ├─ hooks/       # use-<thing>.ts
│  ├─ lib/         # selectors, filters, static config
│  ├─ providers/   # <domain>-provider.tsx
│  └─ types/       # <domain>.type.ts
├─ hooks/          # generic hooks only (e.g. use-is-desktop.ts)
└─ lib/            # client infrastructure only (auth client, query layer)
```

A feature folder contains **only** those groups — no files in the feature root, no `common/`, `utils/`, `helpers/`. Choose the group by role, not convenience:

| File role                                                 | Location                                          |
| --------------------------------------------------------- | ------------------------------------------------- |
| Next.js route, layout, metadata                           | `app/`                                            |
| Product-wide shell (icons, wrappers, theme, toasts)       | `components/`                                     |
| Domain UI component                                       | `features/<domain>/components/` (or `<surface>/`) |
| Domain provider, hook, selector, filter, static config    | `features/<domain>/{providers,hooks,lib}/`        |
| Mock data (`*.mocks.ts`), type declarations (`*.type.ts`) | `features/<domain>/{data,types}/`                 |
| Hook or utility shared by 2+ features (generic)           | `apps/web/hooks/` or `apps/web/lib/`              |
| Logic shared by 2+ apps                                   | `packages/<name>`                                 |

- **Domain code never lives at app level.** Root `components/`, `hooks/` and `lib/` are shell and infrastructure only; `components/inbox/`, `hooks/use-triage-*` or `lib/triage-*` outside the owning feature is a review blocker.
- **Naming follows the domain, not the URL** (`triage`, `navigation` — never a route segment like `inbox`). `app/` owns URLs; `features/` owns the domain.
- **One-way dependency:** `app → features → components/lib/hooks` and `features → @repo/*`. A feature never imports from `app/`; features may import another feature's `components/`, `hooks/`, `lib/` and `types/` via `@/`, but never its `data/` mocks.
- **No duplicated domain logic.** A selector/hook/type needed twice belongs to the feature that owns the concept and is imported via `@/` — never copied, never reach into another feature's mocks, never park domain logic in `apps/web/lib/`.
- **Create groups only when they exist** — no placeholder `providers/` or `data/`.

Group rules:

- **`components/`** — presentational only: data passed in or read via a feature hook; no fetching, no domain selectors, no route logic. Single-surface features keep files directly in `components/` with a `components/index.ts` barrel; multi-surface features use one subfolder per surface, each with its own `index.ts` and **no** catch-all barrel (consumers import `@/features/triage/components/feed`). Sibling imports use `./`, cross-folder imports use `@/`.
- **`data/`** — `*.mocks.ts` fixtures only, exported as `_DATA` constants. Private to the owning feature; never imported by another feature or by `app/`.
- **`hooks/`** — one hook per file, exported symbol matches the file (`use-triage.ts` → `useTriage`). Domain data intent and mutations live here, not in components.
- **`lib/`** — framework-free logic and static config: selectors, derivations, filters, `*_META` maps, tab/section data. No hooks, providers or JSX (importing an icon as a value is fine). Files are `<domain>-<concern>.ts`; split a file once it serves two surfaces (`triage-feed.ts` vs `triage-tasks.ts`).
- **`providers/`** — React context only, one per file, `<domain>-provider.tsx`, exporting `<Domain>Provider` and its context. State contracts live in `types/<domain>-store.type.ts`.
- **`types/`** — declarations only (`import type`, no runtime values), `<domain>.type.ts` or `<domain>-<aspect>.type.ts`.
- **`app/`** — routes only. `page.tsx` renders a feature view; no domain selectors, store reads, derived state or component definitions. Anything beyond a Suspense boundary plus one feature view moves into `features/<domain>/components/<surface>/`.

## Path aliases

- Never use `../` or `../../`; only `./sibling` inside the same folder.
- Packages: `@repo/{ai,db,env,queue,schemas,ui,eslint-config,typescript-config}`.
- Inside an app `@/` is the app root: `@/features/triage/components/feed`, `@/features/triage/hooks/use-triage`, `@/components/wrappers/page-wrapper`, `@/lib/auth-client`.
- `@repo/ui` exports `.`, each component by name (`@repo/ui/button`) and `./globals.css`; its `lib`/`hooks` folders are internal and never exported — co-locate hooks and import via `./sibling`.
- A new alias must start with `@` and be declared in the relevant `tsconfig.json` `paths` (plus Next config if needed) before first use.

## UI components

- Use `@repo/ui` before writing new ones. If a component is missing, run `pnpm dlx shadcn@latest add <name>` from `packages/ui` (config `base-nova`, Base UI primitives), then:
  - `packages/ui/src/components/<name>/<name>.tsx` plus an `index.ts` barrel (`export * from "./<name>";`)
  - the root `packages/ui/src/components/index.ts` re-exports every component
  - `packages/ui/package.json` gains `"./<name>": "./src/components/<name>/index.ts"`
- If it still isn't available, ask instead of inventing a one-off component.
- Icons come from `@tabler/icons-react`; do not add a new icon, animation or UI library without asking.

## Contracts & drift (`@repo/schemas`)

Types are derived, never copied. A shape declared twice is a shape that will drift.

- **Wire shapes live here, in both directions.** Bodies, params, query strings **and** responses each get a zod schema; the exported type is always `z.infer` of it. The server imports the type, the client imports the schema and parses with it.
- **Enums come from Prisma.** Use `z.enum(<PrismaEnum>)` with the enum imported from `@repo/db/enums` — never retype values, never hand-build `z.enum(["A", "B"])`, never keep a parallel `*_STATUSES`/`*_PRIORITIES` array. Import `@repo/db/enums`, not `@repo/db`: the root export pulls `pg` and `serverEnv` into the browser bundle.
- **Dates cross the wire as strings.** Declare response dates as `z.coerce.date()` (`z.coerce.date().nullable()` when nullable) and parse on the client — importing only the type hands you a `Date` that is really an ISO string.
- **The envelope is shared.** `ERROR_CODES`, `ApiErrorType` and `ApiEnvelopeType` live in `@repo/schemas/http.ts`; `apps/server/src/lib/http` only serializes them.
- **One owner per contract.** API payloads live here, queue names and job payloads in `@repo/queue`, enum values come from Prisma. Never duplicate a payload into another package.
- **Every schema field must be consumed.** A validated field the handler ignores is a silent lie — `emailListQuerySchema` once advertised `preparedAction`/`actionStatus` while `emailService.list` dropped them. If nothing reads it, it does not belong in the schema.
- **No dead exports.** Zero references means drift waiting to be trusted; delete it in the change that removes its last consumer.

## Data fetching & errors

- Server state goes through TanStack Query (add the dependency first): typed calls in `apps/web/lib/query/api/*`, keys in `apps/web/lib/query/keys.ts`. Domain query/mutation hooks live in `features/<domain>/hooks/`; only hooks shared by multiple features live in `apps/web/hooks/`. Invalidate the relevant keys after mutations.
- Unwrap the envelope (`{ status, data, message, error, success }`, `@repo/schemas/http.ts`) in the API layer; components consume typed data, never raw responses.
- Parse every response with its own schema (`emailSummarySchema.parse(json)`) instead of casting: parsing turns wire strings into `Date` and rejects payloads the server no longer sends.
- Components stay presentational; data intent and mutations live in hooks.
- Surface API failures with the shared toast; never `window.alert` or `window.confirm`.
- Render rich or untrusted content through a sanitizer; never `dangerouslySetInnerHTML` on email or user content.

## Server layering (`apps/server`, `apps/worker`)

One-way dependency only: `route → controller → service → lib`.

| Layer             | May import                                                               | Must not import                             |
| ----------------- | ------------------------------------------------------------------------ | ------------------------------------------- |
| `*.route.ts`      | middleware, controller, `@repo/schemas`                                  | service, prisma, lib                        |
| `*.controller.ts` | service, `lib/http`, `@repo/schemas` types                               | prisma, googleapis, bullmq, business rules  |
| `*.service.ts`    | prisma, lib, `@repo/schemas` types, other services (acyclic), `AppError` | req/res, express types                      |
| `lib/*`           | pure third-party deps (googleapis, nodemailer, bullmq client)            | `modules/*`, prisma, `AppError`, HTTP codes |

- **`how` vs `why`:** talking to Gmail, sending SMTP, pushing a job, parsing MIME is `lib`; upserting an email, marking an account disconnected, deciding what to enqueue, 404 vs 409 is a `service`.
- `lib` never imports `modules/*`, `prisma` or `AppError` — it returns data or throws a domain error and the service maps it to `AppError` with an explicit code (`"NOT_FOUND"`, `"CONFLICT"`, …). A service may import a lib, never the reverse. Single exception: `lib/better-auth` declares the account database hooks, so it composes `accountsService` and `emailSyncService`.
- Controllers are one service call plus one `okResponse`: no queries, conditionals or response shaping.
- One responsibility per service: `email.service` = reads/CRUD, `email-sync.service` = sync use-case, `email-analysis.service` = enqueue use-case. No service re-implements another module's logic; hooks, routes, processors and workers call the owning service and never reach into `lib`.
- `apps/worker` mirrors the split: `processors/*` are use-cases, `lib/*` are adapters, and it imports contracts from `@repo/*`, never from `apps/server`.
- Litmus for a new file: delete the HTTP layer — does it still make sense? Yes → `service`/`lib`; no → controller/route. Litmus for `lib`: publishable as a standalone adapter with zero knowledge of Sloth's DB, auth or API? No → not `lib`.
- Middleware only translates errors into the envelope and forwards unknown errors via `next(err)`.
- `AppError` lives in `apps/server/src/errors/app-error.ts`; services throw it, `middlewares/error.middleware.ts` maps it.

### Module layout (`apps/server/src/modules`)

- One folder per domain (`email/`, `email-sync/`, `accounts/`, `version/`); no loose files at `modules/` root.
- Files are `<domain>.<role>.ts` with exactly one role (`route`, `controller`, `service`, `types`). Two files sharing a role means two domains — split the folder, never lengthen the name.
- A module owns its URL prefix: `/emails/summary` lives in `modules/email`, `/emails/sync` in `modules/email-sync`. Cross-module imports go through the owning service.

## Git

- **Never commit automatically** — no `git add`, `git commit`, `git push` or any history-changing command unless the user asks in the current request. Finishing a task is never implicit permission.
- **"git commit all" / "commit all" means split into logical grouped commits**, one coherent unit each (feature, fix, config, docs, refactor), staged and committed separately. Inspect `git status` and `git diff` before staging.
- Conventional Commits: `type(scope): summary`; types `feat|fix|chore|docs|refactor|test|build|ci|perf`; scopes `web|server|worker|ui|db|env|schemas|ai|queue|config|repo`.
- Never commit secrets or `.env*`; do not push unless explicitly asked.

## Quality gates

Run in this order after every change and fix failures before reporting done: `pnpm lint` (ESLint `--max-warnings 0`, zero warnings) → `pnpm check-types` (`tsc --noEmit` / `next typegen`) → `pnpm test` (not wired up yet) → `pnpm build` (required when touching app code, package exports, build config or route files).

- Scope to the workspaces you touched while iterating (`pnpm exec turbo run lint check-types --filter=web`); run the full set from the repo root before finishing.
- **No test runner yet:** no `test` script and no `test` task in `turbo.json`. When adding one (e.g. Vitest), add the workspace script and the `turbo.json` task (`dependsOn`/`inputs`) in the same change — it then becomes a required gate.
- Never report green when a gate errored; if a failure is outside your change, say so with the exact command and error.
- Verify with the real command: a change that type-checks can still fail `pnpm build` (Next.js prerender, Suspense boundaries).
- Keep TypeScript strict; avoid `any` unless unavoidable and justified.

## Code style

- TypeScript everywhere; no JS source files unless a tool requires them. Follow neighbouring patterns and reuse existing utilities before adding new ones.
- Prettier owns formatting; don't hand-format. Self-documenting code — comment only where logic is genuinely non-obvious.
- Reset per-route/component state with `key` remounts instead of `setState` inside `useEffect` (lint enforces `react-hooks/set-state-in-effect`).
