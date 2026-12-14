"use client";

import { TriageLabels } from "@/features/triage/components/feed/triage-labels";
import {
  TRIAGE_CATEGORY_BADGE_META,
  toTriageCategoryLabel,
} from "@/features/triage/lib/triage-category";
import { TRIAGE_PRIORITY_BADGE_META } from "@/features/triage/lib/triage-priority";
import type { TriageMailType } from "@/features/triage/types/triage.type";
import { useIsDesktop } from "@/hooks/use-is-desktop";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@repo/ui/accordion";
import { Button } from "@repo/ui/button";
import { Checkbox } from "@repo/ui/checkbox";
import { cn } from "@repo/ui/cn";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@repo/ui/sheet";
import { Textarea } from "@repo/ui/textarea";
import {
  IconArchive,
  IconCalendarEvent,
  IconChecklist,
  IconCircleCheck,
  IconSend,
  IconSparkles,
  IconTag,
  IconX,
} from "@tabler/icons-react";
import { useState } from "react";

const RECEIVED_AT_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

const formatReceivedAt = (value: string) =>
  RECEIVED_AT_FORMATTER.format(new Date(value));

type TriageApprovalDrawerPropsType = {
  mail: TriageMailType | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onApprove: (mailId: string, draft?: string) => void;
  onReject: (mailId: string) => void;
  onToggleActionItem: (mailId: string, actionItemId: string) => void;
};

type TriageApprovalDrawerContentPropsType = Omit<
  TriageApprovalDrawerPropsType,
  "mail" | "isOpen" | "onOpenChange"
> & {
  mail: TriageMailType;
};

const TriageApprovalDrawerContent = ({
  mail,
  onApprove,
  onReject,
  onToggleActionItem,
}: TriageApprovalDrawerContentPropsType) => {
  const [draft, setDraft] = useState(mail.draft ?? "");

  const priority = TRIAGE_PRIORITY_BADGE_META[mail.priority];
  const category = TRIAGE_CATEGORY_BADGE_META[mail.category];
  const hasDraft = Boolean(mail.draft);
  const isReplyProposed = mail.category === "REQUIRES_REPLY";
  const proposedLabel = mail.proposedLabel;
  const hasActionItems = mail.actionItems.length > 0;
  const actionItemCount = mail.actionItems.length;

  const approveLabel =
    mail.category === "ACTION_TASK"
      ? "Approve & add task"
      : hasDraft
        ? "Approve draft"
        : "Approve & archive";

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex shrink-0 items-start gap-3 border-b px-5 py-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold text-secondary-foreground">
          {mail.initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <SheetTitle className="truncate text-sm font-semibold text-foreground">
              {mail.sender}
            </SheetTitle>
            <TriageLabels
              name={toTriageCategoryLabel(mail.category)}
              variant={category.variant}
              icon={category.icon}
            />
            <TriageLabels
              name={priority.label}
              variant={priority.variant}
              icon={priority.icon}
            />
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {mail.senderEmail}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
            {formatReceivedAt(mail.receivedAt)}
          </p>
          <SheetDescription className="mt-1 truncate text-xs font-medium text-foreground/90">
            {mail.subject}
          </SheetDescription>
        </div>

        <SheetClose
          render={<Button variant="ghost" size="icon-sm" aria-label="Close" />}
        >
          <IconX />
        </SheetClose>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-4 p-5">
          <section className="rounded-xl border bg-muted/30 p-4">
            <div className="flex items-center gap-1.5">
              <IconSparkles className="size-4 shrink-0 text-primary" />
              <h3 className="text-[11px] font-semibold tracking-wide text-secondary-foreground uppercase">
                Sloth Intelligence
              </h3>
            </div>

            <p className="mt-2 text-[13px] leading-relaxed text-foreground">
              {mail.summary}
            </p>

            {mail.bulletPoints.length > 0 ? (
              <ul className="mt-3 flex flex-col gap-1.5">
                {mail.bulletPoints.map((bulletPoint) => (
                  <li
                    key={bulletPoint}
                    className="flex gap-2 text-[13px] leading-relaxed text-secondary-foreground"
                  >
                    <span
                      aria-hidden
                      className="mt-[7px] size-1 shrink-0 rounded-full bg-primary"
                    />
                    <span>{bulletPoint}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {hasActionItems ? (
              <div className="mt-4 border-t pt-3">
                <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                  Extracted Actions
                </p>
                <ul className="mt-2 flex flex-col gap-1">
                  {mail.actionItems.map((actionItem) => (
                    <li key={actionItem.id}>
                      <label
                        className={cn(
                          "-mx-1 flex cursor-pointer items-start gap-2.5 rounded-lg px-1 py-1.5 transition-colors hover:bg-background/60",
                          actionItem.isCompleted && "opacity-60",
                        )}
                      >
                        <Checkbox
                          checked={actionItem.isCompleted}
                          onCheckedChange={() =>
                            onToggleActionItem(mail.id, actionItem.id)
                          }
                          aria-label={actionItem.label}
                          className="mt-0.5"
                        />
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              "block text-[13px] leading-snug text-foreground",
                              actionItem.isCompleted &&
                                "text-muted-foreground line-through",
                            )}
                          >
                            {actionItem.label}
                          </span>
                          {actionItem.dueDate ? (
                            <TriageLabels
                              name={actionItem.dueDate}
                              variant="warn"
                              icon={IconCalendarEvent}
                              className="mt-1"
                            />
                          ) : null}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          <Accordion className="rounded-xl border px-4">
            <AccordionItem value="original-email">
              <AccordionTrigger className="text-[13px]">
                View original email
              </AccordionTrigger>
              <AccordionContent>
                <p className="text-[13px] leading-relaxed whitespace-pre-wrap text-secondary-foreground">
                  {mail.bodyText}
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <section className="rounded-xl border p-4">
            <div className="flex items-center gap-1.5">
              <IconSend className="size-4 shrink-0 text-primary" />
              <h3 className="text-[11px] font-semibold tracking-wide text-secondary-foreground uppercase">
                Proposed Agent Action
              </h3>
            </div>

            {isReplyProposed ? (
              <div className="mt-3">
                <p className="text-[11px] text-muted-foreground">
                  To:{" "}
                  <span className="font-medium text-foreground">
                    {mail.senderEmail}
                  </span>
                </p>
                <Textarea
                  aria-label="Draft reply"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  className="mt-2 min-h-32 bg-background text-[13px] leading-relaxed"
                />
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Edit freely — changes are saved locally when you approve.
                </p>
              </div>
            ) : mail.category === "ACTION_TASK" ? (
              <div className="mt-3 flex items-start gap-2.5 rounded-lg border bg-muted/30 p-3">
                <IconChecklist className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-[13px] font-medium text-foreground">
                    {actionItemCount > 0
                      ? `${actionItemCount} extracted ${
                          actionItemCount === 1 ? "task" : "tasks"
                        } ready`
                      : "Deadline tracked as a task"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Approving adds this to Tasks and archives the email.
                  </p>
                </div>
              </div>
            ) : proposedLabel ? (
              <div className="mt-3 flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/30 p-3">
                  <IconTag className="size-4 shrink-0 text-secondary-foreground" />
                  <span className="text-[13px] text-secondary-foreground">
                    Apply label:
                  </span>
                  <TriageLabels
                    name={proposedLabel}
                    variant="neutral"
                    icon={IconTag}
                  />
                </div>
                <div className="flex items-center gap-2 px-1 text-[13px] text-secondary-foreground">
                  <IconCircleCheck className="size-4 shrink-0 text-primary" />
                  <span>Mark as read and archive</span>
                </div>
              </div>
            ) : (
              <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-dashed bg-muted/30 p-3">
                <IconCircleCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-[13px] font-medium text-foreground">
                    No reply needed — archive on approval
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Sloth will file this email once you approve.
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      <footer className="flex shrink-0 flex-col-reverse gap-2 border-t bg-popover p-3 sm:flex-row sm:items-center md:p-4">
        <Button
          variant="secondary"
          onClick={() => onReject(mail.id)}
          className="w-full cursor-pointer sm:flex-1"
        >
          <IconArchive />
          Reject
        </Button>
        <Button
          onClick={() => onApprove(mail.id, hasDraft ? draft : undefined)}
          className="w-full cursor-pointer sm:flex-[2]"
        >
          <IconSend />
          {approveLabel}
        </Button>
      </footer>
    </div>
  );
};

export const TriageApprovalDrawer = ({
  mail,
  isOpen,
  onOpenChange,
  onApprove,
  onReject,
  onToggleActionItem,
}: TriageApprovalDrawerPropsType) => {
  const isDesktop = useIsDesktop();

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent
        side={isDesktop ? "right" : "bottom"}
        showCloseButton={false}
        className={cn(
          "gap-0 p-0",
          isDesktop
            ? "data-[side=right]:w-full data-[side=right]:max-w-[480px] data-[side=right]:sm:max-w-[480px] data-[side=right]:shadow-2xl"
            : "data-[side=bottom]:h-[100dvh] data-[side=bottom]:max-h-[100dvh] data-[side=bottom]:w-full data-[side=bottom]:max-w-none",
        )}
      >
        {mail ? (
          <TriageApprovalDrawerContent
            key={mail.id}
            mail={mail}
            onApprove={onApprove}
            onReject={onReject}
            onToggleActionItem={onToggleActionItem}
          />
        ) : null}
      </SheetContent>
    </Sheet>
  );
};
