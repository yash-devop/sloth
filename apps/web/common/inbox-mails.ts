import type { EmailCategory, EmailPriority } from "@repo/schemas";

export type EmailActionBadge =
  "NEEDS_REPLY" | "DUE_TODAY" | "DUE_TOMORROW" | "OVERDUE";

export type InboxMail = {
  id: string;
  sender: string;
  senderEmail: string;
  initials: string;
  subject: string;
  preview: string;
  shortMessagePreview: string;
  time: string;
  /** Sortable timestamp behind `time`; used for oldest-first ordering. */
  receivedAt: string;
  unread: boolean;
  category: EmailCategory;
  priority: EmailPriority;
  action?: EmailActionBadge;
};

export const INBOX_MAILS_DATA: InboxMail[] = [
  {
    id: "1",
    sender: "Stripe",
    senderEmail: "no-reply@stripe.com",
    initials: "ST",
    subject: "Your payout is on the way",
    preview: "A payout of $1,284.00 is on its way to your bank account.",
    shortMessagePreview: "Payout of $1,284.00 is on the way.",
    time: "9:41 AM",
    receivedAt: "2026-12-07T09:41:00Z",
    unread: true,
    category: "FINANCE",
    priority: "MEDIUM",
  },
  {
    id: "2",
    sender: "GitHub",
    senderEmail: "notifications@github.com",
    initials: "GH",
    subject: "New pull request #42",
    preview: "sara opened a pull request: feat: add triage queue filters.",
    shortMessagePreview: "sara opened PR #42: triage queue filters.",
    time: "8:15 AM",
    receivedAt: "2026-12-07T08:15:00Z",
    unread: true,
    category: "WORK",
    priority: "HIGH",
    action: "NEEDS_REPLY",
  },
  {
    id: "3",
    sender: "Acme Inc.",
    senderEmail: "projects@acme.com",
    initials: "AC",
    subject: "Submit project proposal",
    preview: "Reminder: the proposal is due today at 5:00 PM.",
    shortMessagePreview: "Proposal due today at 5:00 PM.",
    time: "7:52 AM",
    receivedAt: "2026-12-07T07:52:00Z",
    unread: true,
    category: "WORK",
    priority: "HIGH",
    action: "DUE_TODAY",
  },
  {
    id: "4",
    sender: "Notion",
    senderEmail: "digest@notion.so",
    initials: "NO",
    subject: "Weekly workspace digest",
    preview: "12 updates across your workspace this week.",
    shortMessagePreview: "12 updates across your workspace.",
    time: "Yesterday",
    receivedAt: "2026-12-06T18:20:00Z",
    unread: false,
    category: "PROMOTIONS",
    priority: "LOW",
  },
  {
    id: "5",
    sender: "Figma",
    senderEmail: "notifications@figma.com",
    initials: "FI",
    subject: "Design feedback received",
    preview: "Sara left 6 comments on the inbox redesign file.",
    shortMessagePreview: "Sara left 6 comments on the redesign.",
    time: "Yesterday",
    receivedAt: "2026-12-06T11:05:00Z",
    unread: false,
    category: "WORK",
    priority: "MEDIUM",
  },
  {
    id: "6",
    sender: "Google",
    senderEmail: "no-reply@accounts.google.com",
    initials: "GO",
    subject: "Security alert on your account",
    preview: "A new sign-in was blocked on an unrecognized device.",
    shortMessagePreview: "New sign-in blocked on an unknown device.",
    time: "Yesterday",
    receivedAt: "2026-12-06T09:12:00Z",
    unread: true,
    category: "PERSONAL",
    priority: "URGENT",
  },
  {
    id: "7",
    sender: "LinkedIn",
    senderEmail: "updates@linkedin.com",
    initials: "LI",
    subject: "Someone viewed your profile",
    preview: "You appeared in 18 searches this week.",
    shortMessagePreview: "You appeared in 18 searches this week.",
    time: "Mon",
    receivedAt: "2026-12-03T16:40:00Z",
    unread: false,
    category: "PROMOTIONS",
    priority: "LOW",
  },
  {
    id: "8",
    sender: "Amazon",
    senderEmail: "ship-confirm@amazon.com",
    initials: "AM",
    subject: "Your order has shipped",
    preview: "Your package is on the way. Track it now.",
    shortMessagePreview: "Your package is on the way.",
    time: "Mon",
    receivedAt: "2026-12-02T10:15:00Z",
    unread: false,
    category: "PROMOTIONS",
    priority: "LOW",
  },
  {
    id: "9",
    sender: "HR Team",
    senderEmail: "hr@acme.com",
    initials: "HR",
    subject: "Interview confirmation",
    preview: "Please confirm your availability for Thursday's interview.",
    shortMessagePreview: "Confirm availability for Thursday's interview.",
    time: "Feb 12",
    receivedAt: "2026-02-12T14:30:00Z",
    unread: false,
    category: "WORK",
    priority: "HIGH",
    action: "NEEDS_REPLY",
  },
  {
    id: "10",
    sender: "AWS",
    senderEmail: "no-reply@aws.amazon.com",
    initials: "AW",
    subject: "Payment failed for your account",
    preview: "We couldn't charge your card. Update your payment method.",
    shortMessagePreview: "We couldn't charge your card.",
    time: "6:30 AM",
    receivedAt: "2026-12-07T06:30:00Z",
    unread: true,
    category: "FINANCE",
    priority: "URGENT",
    action: "DUE_TODAY",
  },
];
