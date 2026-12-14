<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

# Sloth — Email Triage Agent

Sloth is an AI email triage agent. This repo is a Turborepo monorepo: `apps/web` is the product app and shared code lives in `packages/*`. Do not modify the managed Turborepo block above.

## Repository layout

```
my-turborepo/
├─ apps/
│  ├─ web/     # product app — Next.js, port 3000
│  ├─ server/  # Express API — route → controller → service → lib
│  └─ worker/  # BullMQ worker — processors → lib adapters
├─ packages/
│  ├─ ai/                 # @repo/ai — provider abstraction + triage task
│  ├─ db/                 # @repo/db — Prisma 7 client + pg adapter
│  ├─ env/                # @repo/env — env file resolution and schemas
│  ├─ queue/              # @repo/queue — queue names, job schemas, payload types
│  ├─ schemas/            # @repo/schemas — shared zod schemas
│  ├─ ui/                 # @repo/ui — shared React components
│  ├─ eslint-config/      # @repo/eslint-config
│  └─ typescript-config/  # @repo/typescript-config
├─ turbo.json
├─ pnpm-workspace.yaml
└─ package.json
```

- New shared code goes in `packages/<kebab-name>` and is named `@repo/<kebab-name>`; the `packages/*` workspace glob picks it up.
- New apps go in `apps/<kebab-name>`.
- Never duplicate shared logic inside an app — extract it to a package.

## Toolchain

pnpm 11 · Node >= 24 · Turbo 2 · Next.js 16 · React 19 · TypeScript 7 · ESLint 10 · Prettier.

Use pnpm only (no npm/yarn/bun). Run tasks from the repo root:

```sh
pnpm dev            # all apps
pnpm build          # all workspaces, respects ^build
pnpm lint           # eslint, --max-warnings 0
pnpm check-types    # tsc / next typegen
pnpm test           # test suite — not wired up yet, see Quality gates
pnpm format         # prettier
pnpm exec turbo run <task> --filter=web
```

- Use `pnpm exec turbo` unless a global `turbo` is installed.
- `apps/server` builds with tsup into `dist/`; `@repo/db`, `@repo/env`, and `@repo/schemas` are consumed as TypeScript source through their package `exports` maps (no build step).
- Prisma lives in `packages/db`; run its scripts with `pnpm --filter @repo/db <script>` (config: `prisma7.config.ts`).
- New tasks must be declared in `turbo.json` (with `dependsOn`, `inputs`, `outputs` as appropriate) before use.
- Read the installed Turbo docs (block above) before changing `turbo.json` or CLI usage.

## Naming: kebab-case everywhere

- Every file and directory is kebab-case: `email-list.tsx`, `use-triage-feed.ts`, `triage-rules.ts`, `email-list.test.ts`.
- Exceptions only for names a framework/tool mandates: `page.tsx`, `layout.tsx`, `route.ts`, `not-found.tsx`, `next.config.js`, `tsconfig.json`, `package.json`, `README.md`, `AGENTS.md`.
- React components use PascalCase **symbols** in kebab-case **files**: `EmailList` lives in `email-list.tsx`.
- Hooks: `useEmailTriage` in `use-email-triage.ts`.
- Packages: `@repo/<kebab-name>`. Apps: kebab-case folder names.

### Types: always suffix with `Type`

- Every type alias and interface we declare ends in `Type`: `TriageMailType`, `TriageFilterValueType`, `TApiEnvelopeType`, `PropsType`.
- Never double the suffix — `EmailInputType` stays `EmailInputType`, not `EmailInputTypeType`.
- The suffix applies to generics, unions, and inferred schema types alike (`type EmailPriorityType = z.infer<typeof emailPrioritySchema>`).
- Exceptions: global/framework augmentations that must keep their target name (`interface Request` inside `declare global`), third-party names we only import, and Prisma-generated types under `packages/db/generated/`.

### Constant data: SCREAMING_SNAKE_CASE with `_DATA`

- Literal seed/mock/static data collections are `SCREAMING_SNAKE_CASE` with a `_DATA` suffix: `TRIAGE_MAILS_DATA`, `TRIAGE_FILTER_TABS_DATA`, `NAVBAR_ITEMS_DATA`, `NAVBAR_ACCOUNTS_DATA`.
- The suffix marks "literal data", so derived values (`defaultTriageFilter`), lookup/metadata maps (`*_META`), and schema constants (`EMAIL_PRIORITIES`) keep their own conventions.
- Never mix: if a collection is computed rather than literal, it does not take `_DATA`.

### Booleans: prefix with `is` or `has`

- Every function, predicate, or flag that returns or holds a boolean starts with `is` or `has`: `isReplyRequired`, `hasDeadline`, `isDecisionNeeded`, `isInvalidGrant`, `isActivePath`, `isAllSelected`, `hasPartialSelection`.
- A bare noun or verb is not a boolean name: `mailRequiresReply` → `isReplyRequired`, `hideOnMobile` → `isHiddenOnMobile`, `allSelected` → `isAllSelected`.
- Negations live in the expression, not the name: `!isReplyRequired(mail)`, never `isNotReplyRequired` or `noReplyRequired`.
- Handlers and toggles stay verb-first because they return nothing meaningful: `toggleAll`, `toggle`, `handleFilters`, `onCheckedChange`.
- Keep the rule in the identifier, not the parameter: `isReplyRequired(mail)`, not `mailIsReplyRequired`.

## `apps/web` structure: feature-first, no flat features

Every product domain lives in exactly one feature folder. UI, hooks, logic, state, types, and mock data for that domain stay inside it. The tree is fixed:

```
apps/web/
├─ app/                       # Next.js routes only — thin route files
├─ components/                # product-wide shell only
│  ├─ icons/
│  ├─ toast/
│  ├─ wrappers/
│  ├─ theme-provider.tsx
│  └─ theme-toggle.tsx
├─ features/
│  ├─ navigation/             # one folder per domain
│  │  ├─ components/          # single-surface feature: files + one barrel
│  │  │  ├─ navbar.tsx
│  │  │  ├─ navbar-account-menu.tsx
│  │  │  ├─ mobile-tab-bar.tsx
│  │  │  ├─ nav-badge.tsx
│  │  │  └─ index.ts
│  │  ├─ data/
│  │  │  └─ navbar.mocks.ts
│  │  ├─ hooks/
│  │  │  └─ use-navbar-items.ts
│  │  ├─ lib/
│  │  │  ├─ is-active-path.ts
│  │  │  └─ navbar-items.ts
│  │  └─ types/
│  │     └─ navbar.type.ts
│  └─ triage/
│     ├─ components/          # multi-surface feature: one subfolder per surface
│     │  ├─ agent-log/
│     │  │  ├─ agent-log-list.tsx
│     │  │  ├─ agent-log-view.tsx
│     │  │  └─ index.ts
│     │  ├─ feed/
│     │  │  ├─ triage-feed-view.tsx
│     │  │  ├─ triage-mail-list.tsx
│     │  │  ├─ triage-mail-row.tsx
│     │  │  ├─ triage-approval-drawer.tsx
│     │  │  ├─ triage-filter-tab.tsx
│     │  │  ├─ triage-labels.tsx
│     │  │  ├─ triage-briefing-strip.tsx
│     │  │  ├─ noise-archive-bar.tsx
│     │  │  ├─ last-sync.tsx
│     │  │  └─ index.ts
│     │  └─ tasks/
│     │     ├─ tasks-view.tsx
│     │     ├─ task-section-list.tsx
│     │     ├─ task-row.tsx
│     │     ├─ tasks-empty-state.tsx
│     │     └─ index.ts
│     ├─ data/
│     │  └─ triage.mocks.ts
│     ├─ hooks/
│     │  ├─ use-triage.ts
│     │  └─ use-triage-selection.ts
│     ├─ lib/
│     │  ├─ triage-filter.ts
│     │  ├─ triage-filter-tabs.ts
│     │  ├─ triage-priority.ts
│     │  ├─ triage-category.ts
│     │  ├─ triage-feed.ts
│     │  ├─ triage-task-sections.ts
│     │  └─ triage-tasks.ts
│     ├─ providers/
│     │  └─ triage-provider.tsx
│     └─ types/
│        ├─ triage.type.ts
│        ├─ triage-filter.type.ts
│        └─ triage-store.type.ts
├─ hooks/                     # generic hooks only (e.g. use-is-desktop.ts)
└─ lib/                       # client infrastructure only (auth client, query layer)
```

### Placement rules (no exceptions)

- A feature folder contains **only** these groups: `components/`, `data/`, `hooks/`, `lib/`, `providers/`, `types/`. No files directly in the feature root, no `common/`, `utils/`, `helpers/`, or other invented folders. If a file fits none of the groups, ask before creating a new one.
- Choose the group by role, not convenience:

  | File role                                                | Location                                                             |
  | -------------------------------------------------------- | -------------------------------------------------------------------- |
  | Next.js route, layout, metadata                          | `app/`                                                               |
  | Product-wide shell (icons, wrappers, theme, toasts)      | `components/`                                                        |
  | Domain UI component                                      | `features/<domain>/components/` (or `<surface>/` when multi-surface) |
  | Domain React context provider                            | `features/<domain>/providers/`                                       |
  | Domain hook                                              | `features/<domain>/hooks/`                                           |
  | Selector, filter, derivation, static config, lookup map  | `features/<domain>/lib/`                                             |
  | Mock/fixture data (`*.mocks.ts`)                         | `features/<domain>/data/`                                            |
  | Type declarations (`*.type.ts`)                          | `features/<domain>/types/`                                           |
  | Hook/utility shared by 2+ features (generic, non-domain) | `apps/web/hooks/` or `apps/web/lib/`                                 |
  | Logic shared by 2+ apps                                  | `packages/<name>`                                                    |

- **Domain code never lives at app level.** `components/`, `hooks/`, and `lib/` at the app root are reserved for shell and infrastructure. Adding `components/inbox/`, `hooks/use-triage-*`, or `lib/triage-*` anywhere outside the owning feature is a review blocker.
- **Feature naming follows the domain, not the URL.** Folder is the product-domain noun (`triage`, `navigation`), never a route segment (`inbox`). `app/` owns URLs; `features/` owns the domain. Renaming URLs is a product decision and never part of a refactor.
- **One-way dependency:** `app → features → components/lib/hooks` and `features → @repo/*`. A feature must never import from `app/`. Features may import other features' `components/`, `hooks/`, `lib/`, and `types/` through `@/`, but never another feature's `data/` mocks.
- **No duplicated domain logic.** If two features need the same selector, hook, or type, it belongs to the feature that owns the concept and the other feature imports it through `@/`. Never copy it, never reach into another feature's mocks, and never park domain logic in `apps/web/lib/` — that folder is infrastructure only.
- **Create groups only when they exist.** Omit an empty `providers/` or `data/` folder; do not scaffold placeholders.
- Every new feature gets this exact shape, and every new file must fit the placement table before it is written.

### Group rules

- **`components/`** — presentational UI only. Render props/data passed in or read via a feature hook; no fetching, no derived domain selectors, no route logic. Kebab-case file, PascalCase symbol.
  - Single-surface feature: components sit directly in `components/` with a `components/index.ts` barrel (`features/navigation`).
  - Multi-surface feature: one subfolder per surface (`feed/`, `tasks/`, `agent-log/`), each with its own `index.ts` barrel. Do **not** add a catch-all `components/index.ts`; consumers import the surface they need (`@/features/triage/components/feed`).
  - Sibling imports use `./`; every cross-folder import uses `@/`.
- **`data/`** — `*.mocks.ts` fixtures only, exported as `SCREAMING_SNAKE_CASE` `_DATA` constants. Private to the owning feature; never imported by another feature or by `app/`. Replace with the query layer as it is built.
- **`hooks/`** — one hook per file, `<use-thing>.ts`, exported symbol matches the file name (`use-triage.ts` → `useTriage`). Domain data intent and mutations live here, not in components.
- **`lib/`** — framework-free logic and static config: selectors, derivations, filters, lookup maps (`*_META`), tab/section data. No hooks, providers, or JSX; a static metadata map may import icon components as values. Files are `<domain>-<concern>.ts`; when a file starts serving two surfaces, split it (`triage-feed.ts` vs `triage-tasks.ts`).
- **`providers/`** — React context only, one provider per file, `<domain>-provider.tsx`, exporting `<Domain>Provider` and its context. State contracts live in `types/<domain>-store.type.ts`.
- **`types/`** — type declarations only (`import type`, no runtime values). Files are `<domain>.type.ts` or `<domain>-<aspect>.type.ts`.
- **`app/`** — routes only. `page.tsx` renders a feature view or composes feature components; `layout.tsx` composes layout primitives. No domain selectors, store reads, hook-heavy state, derived state, or component definitions in route files. A route that grows beyond a Suspense boundary plus a single feature view should move that logic into `features/<domain>/components/<surface>/`.

## Path aliases (required, always start with `@`)

- Never import across directories with relative paths (`../`, `../../`). Only `./sibling` inside the same folder is allowed.
- Workspace packages: `@repo/ai`, `@repo/db`, `@repo/env`, `@repo/queue`, `@repo/schemas`, `@repo/ui`, `@repo/eslint-config`, `@repo/typescript-config`.
- Inside an app, `@/` maps to that app's root:
  - `@/features/triage/components/feed`
  - `@/features/triage/hooks/use-triage`
  - `@/features/triage/lib/triage-filter`
  - `@/components/wrappers/page-wrapper`
  - `@/hooks/use-is-desktop`
  - `@/lib/auth-client`
- Domain code lives only in `features/<domain>/`; the tree, placement table, and group rules above are normative. There is no catch-all `common/`, `utils/`, or `helpers/` folder.
- `@repo/ui` exports `"."`, each component by name (e.g. `./button`), and `./globals.css`; import components as `@repo/ui/button`.
- Do not export the `lib` or `hooks` folders from `package.json`; they are internal. Co-locate hooks with the component that uses them and import via `./sibling`.
- Any new alias must start with `@`, be declared in the relevant `tsconfig.json` `paths` (plus Next config if needed) before first use, and stay consistent across apps.

## UI components

- Always use components from `@repo/ui` before writing new ones.
- If a component is missing, run `pnpm dlx shadcn@latest add <name>` from `packages/ui` (config: `base-nova`, Base UI primitives).
- Required structure after adding a component:
  - Each component lives in its own folder: `packages/ui/src/components/<name>/` with `<name>.tsx` and an `index.ts` barrel (`export * from "./<name>";`).
  - The root barrel `packages/ui/src/components/index.ts` re-exports every component.
  - `packages/ui/package.json` exports `.` as `./src/components/index.ts`, plus one entry per component: `"./<name>": "./src/components/<name>/index.ts"`.
  - Apps import components as `@repo/ui/<kebab-name>`.
- If it still isn't available, ask the user instead of inventing a one-off component.
- Use @tabler/icons-react icons consistently; do not add a new icon, animation, or UI library without asking.

## Data fetching & errors

- Server state goes through TanStack Query (add the dependency first): typed API calls in `apps/web/lib/query/api/*`, keys centralized in `apps/web/lib/query/keys.ts`. Domain query and mutation hooks live in `features/<domain>/hooks/`; only hooks shared by multiple features live in `apps/web/hooks/`. Invalidate the relevant keys after mutations.
- Unwrap the API envelope (`{ status, data, message, error }`) in the API layer; components consume typed data, never raw responses.
- Keep components presentational; data intent and mutations live in hooks.
- Surface API failures with the shared toast component; never use `window.alert` or `window.confirm`.
- Render rich/untrusted content through a sanitizer or a safe renderer; never use `dangerouslySetInnerHTML` on email or user content.

## Server layering (`apps/server`, `apps/worker`)

One-way dependency only: `route → controller → service → lib`. Never the reverse.

| Layer             | May import                                                    | Must not import                             |
| ----------------- | ------------------------------------------------------------- | ------------------------------------------- |
| `*.route.ts`      | middleware, controller, `@repo/schemas`                       | service, prisma, lib                        |
| `*.controller.ts` | service, `lib/http`                                           | prisma, googleapis, bullmq, business rules  |
| `*.service.ts`    | prisma, lib, other services (acyclic), `AppError`             | req/res, express types                      |
| `lib/*`           | pure third-party deps (googleapis, nodemailer, bullmq client) | `modules/*`, prisma, `AppError`, HTTP codes |

- The test for every function: does it know **why**, or only **how**? `how` (talk to Gmail, send SMTP, push a job, parse MIME) lives in `lib`; `why` (upsert this email, mark an account disconnected, decide what to enqueue, 404 vs 409) lives in a `service`.
- `lib` must never import `modules/*`. If it does, a cycle already exists — that logic belongs in a service. A service may import a lib; a lib must never import a service. Single exception: `lib/better-auth` declares the account database hooks, so it composes `accountsService` and `emailSyncService`.
- `lib` must never import `prisma` or throw `AppError`. It returns data or throws a domain error; the service maps it to `AppError` with an explicit code (`"NOT_FOUND"`, `"CONFLICT"`, …).
- Controllers stay one line of service call + one `okResponse`; no queries, no conditionals, no response shaping.
- One responsibility per service file: `email.service` = reads/CRUD, `email-sync.service` = sync use-case, `email-analysis.service` = enqueue use-case. No service re-implements another module's logic.
- Hooks, routes, processors, and workers call the owning service — never re-implement its logic and never reach into `lib`.
- Cross-app contracts (queue names, job payloads, API payloads) live in `@repo/schemas`, never duplicated per app. `apps/worker` follows the same split: `processors/*` are use-cases, `lib/*` are adapters, and it imports contracts from `@repo/schemas`, never from `apps/server`.
- Litmus for a new file: if the HTTP layer were deleted, does the file still make sense? Yes → `service` or `lib`; no → controller or route.
- Litmus for `lib`: could it be published as a standalone adapter with zero knowledge of Sloth's DB, auth, or API? No → not `lib`.
- Middleware only translates errors into the envelope; it never contains business logic and always forwards unknown errors via `next(err)`.

## Git

- **Never commit automatically.** Do not run `git add`, `git commit`, `git push`, or any other history-changing command unless the user explicitly asks in the current request. Finishing a task is never implicit permission to commit.
- **"git commit all" / "commit all" means: split the staged changes into logical, grouped commits — never one dump commit.** Each commit must be one coherent unit (a feature, a fix, a config change, docs, a refactor), and each group is staged and committed separately.
- Inspect `git status` and `git diff` before staging; stage only files belonging to that group.
- Conventional Commits: `type(scope): summary` — types `feat|fix|chore|docs|refactor|test|build|ci|perf`; scopes `web|server|worker|ui|db|env|schemas|ai|queue|config|repo`, one per package or app (`web` = `apps/web`, `ui` = `packages/ui`, `repo` = root-level/tooling changes spanning nothing specific).
- Never commit secrets or `.env*`. Do not push unless explicitly asked.
- Only commit when the user explicitly asks.

## Quality gates

Run these after every change, in this order, and fix failures before reporting the task done:

1. `pnpm lint` — ESLint with `--max-warnings 0`; zero warnings allowed.
2. `pnpm check-types` — `tsc --noEmit` / `next typegen`.
3. `pnpm test` — the test suite (see setup note below).
4. `pnpm build` — required whenever you touch app code, package exports, build config, or route files.

- While iterating, scope to the workspaces you touched (`pnpm exec turbo run lint check-types --filter=web`); before finishing, run the full set from the repo root.
- **No test runner is wired up yet.** There is no `test` script and no `test` task in `turbo.json`. When adding one (e.g. Vitest), add the script to the owning workspace(s) and declare a `test` task in `turbo.json` with the right `dependsOn`/`inputs` in the same change — then `pnpm test` becomes a required gate like the others.
- Never report a green result when a gate errored. If a check fails for reasons outside your change, say so explicitly with the exact command and error instead of calling it done.
- Verify with the real command, not by assumption: a change that type-checks can still fail `pnpm build` (e.g. Next.js prerender and Suspense boundaries).
- Keep TypeScript strict; avoid `any` unless unavoidable and justified.

## Code style

- TypeScript everywhere; no JavaScript source files unless a tool requires them.
- Follow existing patterns in neighboring files; reuse existing utilities before adding new ones.
- Prettier owns formatting; don't hand-format.
- Write self-documenting code — add comments only where logic is genuinely non-obvious.
- Reset per-route/component state with `key` remounts instead of `setState` inside `useEffect` (lint enforces `react-hooks/set-state-in-effect`).
- Keep changes type-clean: run the targeted `check-types` and `lint` while iterating, then the full Quality gates before finishing.
