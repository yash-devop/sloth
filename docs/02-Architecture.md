# Sloth — System Architecture & Technical Design (v1.0 LOCKED)

## 1. Monorepo Structure (Turborepo)

- `apps/web`: Next.js (App Router), TypeScript, Tailwind CSS — Landing page + Zero-sidebar App UI (Triage Feed, Approval Drawer, Tasks, Agent Log).
- `apps/server`: Node.js / Express + TypeScript — REST API, Google OAuth, Dodo Payments webhooks, Gmail API execution layer, Postgres queries.
- `apps/worker`: Node.js + BullMQ + Redis — Rate-limited background ingestion, free-tier LLM classification, reply drafting, and fallback routing.
- `packages/db`: Shared Postgres client & schema (Drizzle/Prisma).
- `packages/shared`: Shared Zod schemas, TypeScript types, and triage enums.

## 2. End-to-End Data Flow

```text
[Dodo Payments Checkout (5-Day Trial + UPI/Card Mandate)]
     │ (webhook: subscription.active)
     ▼
[User Whitelisted in Google OAuth Test Users] ──► [Connects Gmail via OAuth]
                                                          │
[Gmail Inbox] ──(Initial Sync / historyId polling)────────┘
     │
     ▼
[apps/server] ──(enqueue threadId)──► [Redis / BullMQ: triage-queue (rate-limited)]
                                              │
                                              ▼
                                       [apps/worker]
                                       1. Fetch full thread & truncate body to 2,000 chars
                                       2. Skip if sent by user or already triaged
                                       3. LLM Pass 1 (Free Tier Primary -> Fallback): Classify + Summary + Deadline + Reasoning
                                       4. If REQUIRES_REPLY -> LLM Pass 2: Draft reply
                                       5. Upsert `triage_items` + Insert `agent_logs`
                                              │
                                              ▼
                                         [Postgres]
                                              │
[apps/web UI] ◄──(GET /api/triage)────────────┘
     │
     │ (User clicks Approve / Send / Archive)
     ▼
[apps/server: POST /api/triage/:id/approve]
     ├──► SEND_REPLY  -> Gmail `messages.send` + remove `INBOX` label
     ├──► CREATE_TASK -> Insert into `tasks` table + remove `INBOX` label
     └──► ARCHIVE     -> Gmail `threads.modify` (remove `INBOX` label)
     └──► Update `triage_items.status = APPROVED` + Write `agent_logs`
```
