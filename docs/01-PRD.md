# Sloth — Product Requirements Document (v1.0 LOCKED)

## 1. Product Definition

Sloth is an **approve-first AI email triage agent** built on top of Gmail. It is not an email client replacement. Users keep Gmail for deep search, reading long threads, and composing from scratch; they open Sloth once or twice a day to clear their inbox in under 2 minutes.

### Core Value Loop

1. **Observe:** New incoming emails are ingested automatically via Gmail sync/webhooks.
2. **Reason & Stage:** The background agent classifies urgency, writes a 1-line summary, explains its reasoning, and pre-stages a concrete action (drafted reply, extracted task, or archive).
3. **Human Gate:** The user reviews staged actions in the Triage Feed or Slide-Over Approval Drawer and approves with one click. Sloth never sends or deletes externally without explicit user approval.

## 2. Target User & Real-World Wedge

- **Primary User:** Solo founders, agency operators, and independent professionals who manage client communications, leads, and scheduling out of Gmail and lose 45–90 minutes daily sorting signal from noise.
- **Activation Metric:** User connects Gmail and approves/clears their first 5 triaged threads within 3 minutes of onboarding.
- **Retention Metric:** User returns at least 4 days/week to clear their Triage Feed.

## 3. Triage Categories & Prepared Actions (Strict Enum)

Every incoming thread is assigned **one** primary bucket and **one** prepared action:

| Bucket           | Criteria                                                                                                         | Prepared Action                                 | Default UI Pill |
| :--------------- | :--------------------------------------------------------------------------------------------------------------- | :---------------------------------------------- | :-------------- |
| `REQUIRES_REPLY` | Direct human question, lead inquiry, scheduling request, or active client thread awaiting response.              | `SEND_REPLY` (Pre-written draft in user's tone) | `Review Draft`  |
| `ACTION_TASK`    | Email contains a deliverable, deadline, invoice/payment, or commitment without needing an immediate email reply. | `CREATE_TASK` (Extracted task title + due date) | `Add Task`      |
| `FYI`            | Receipts, shipping updates, status alerts, or CC threads worth knowing.                                          | `ARCHIVE` (Remove `INBOX` label in Gmail)       | `Archive`       |
| `NOISE`          | Cold outreach, newsletters, automated marketing, social notifications.                                           | `ARCHIVE` (Eligible for bulk `Archive All`)     | `Archive`       |

## 4. MVP User Stories (v1.0 Scope)

- **US-1 (Connect & Sync):** User authenticates via Google OAuth (`gmail.modify`, `gmail.send`, `userinfo.email`) and triggers initial sync of recent unread/inbox threads.
- **US-2 (Triage Feed):** User sees a zero-sidebar, single-column feed displaying Sender, 1-line AI summary, Category badge, and Primary Action pill.
- **US-3 (Category Filtering):** User filters feed via top tabs: `All`, `Requires Reply`, `Tasks`, `Noise`.
- **US-4 (Fast Action Execution):** Clicking `Archive` or `Add Task` on a card immediately executes the action, updates Gmail/DB state, and removes the card from the active feed.
- **US-5 (Batch Noise Clearing):** In the `Noise` tab, user can click `Archive All` to clear all pending `NOISE` items in one operation.
- **US-6 (Slide-Over Approval Drawer):** Clicking any card opens a drawer showing the full thread history alongside an editable reply composer (for `SEND_REPLY`) or task editor (for `CREATE_TASK`).
- **US-7 (Approve & Send):** User edits the AI draft if needed and clicks `Approve & Send`, sending the email via Gmail API in the correct thread (`threadId`, `In-Reply-To`, `References`) and archiving/completing the triage item.
- **US-8 (Tasks View):** Dedicated view listing all approved/extracted tasks with due dates, completion checkboxes, and direct links back to the source Gmail thread.
- **US-9 (Agent Log):** Chronological audit trail showing every processed email, classification reasoning (`"Why Sloth chose this"`), and executed action timestamp.

## 5. Launch, Distribution & 100-User Cap (LOCKED)

- **OAuth Mode:** Google Cloud **Testing Mode** (strict 100-user cap, ₹0 compliance cost, no CASA audit upfront).
- **7-Day Token Expiry Handling:** Because Google Testing Mode expires refresh tokens every 7 days, `apps/web` displays a clean top banner (`"Gmail session expired — Reconnect in 1 click"`) whenever `/api/sync` or `/api/triage` returns `TOKEN_EXPIRED`.
- **CASA Trigger Rule:** Do not apply or pay for CASA Tier 2 verification (~$500–$750) until the waitlist overflows the 100-user cap **and** recurring MRR comfortably pays for the audit.

## 6. Pricing, Trial & Billing Setup (LOCKED)

- **Payment Processor:** **Dodo Payments** (Merchant of Record — supports **UPI AutoPay mandates** for India and Cards/Apple Pay/Google Pay globally with upfront payment mandate on trials).
- **Trial Structure:** **5-Day Free Trial** (or **100 triaged emails**, whichever comes first) with **Card or UPI AutoPay mandate required upfront**.
- **Founding Member Plan (Auto-converts on Day 6, locked for life for first 100 users):**
  - **India:** **₹499 / month**
  - **Global:** **$12 / month**
- **Fair-Use Monthly Cap:** **1,500 triaged emails / month** per active subscriber.
- **Onboarding & Seat Protection Flow:**
  1. Visitor watches 60-second Loom demo on landing page $\rightarrow$ starts 5-day trial via Dodo Payments checkout (mandate upfront).
  2. Dodo fires `subscription.active` webhook $\rightarrow$ user's Gmail is whitelisted in Google Cloud `Test Users` and `subscription_status = 'TRIALING'` is set in Postgres.
  3. On Day 6, if renewal succeeds (`ACTIVE`) $\rightarrow$ user retains their seat. If cancelled or payment fails (`ON_HOLD` / `CANCELLED`) $\rightarrow$ revoke access and remove their email from Google Cloud `Test Users` to free the seat.

## 7. Strict Non-Goals (Out of Scope for v1.0)

- **NO** autonomous sending of emails or deleting/trashing messages.
- **NO** full-text email search engine or folder/label management UI (use Gmail for that).
- **NO** multi-account inbox switching (1 Google account per user in v1.0).
- **NO** calendar booking links, Slack integrations, or custom rule builders.
