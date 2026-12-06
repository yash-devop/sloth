import { inboxMails, type InboxMailGroup } from "@/common/inbox-mails";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@repo/ui/accordion";
import { IconCaretDownFilled } from "@tabler/icons-react";
import { EqualPadding } from "../wrappers/equal-padding";
import { InboxMailRow } from "./inbox-mail-row";

const inboxMailGroups: { value: InboxMailGroup; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "last-7-days", label: "Last 7 Days" },
  { value: "older", label: "Older" },
];

export const InboxMailList = ({
  selectedIds,
  onToggleMail,
}: {
  selectedIds: string[];
  onToggleMail: (id: string) => void;
}) => {
  return (
    <div className="w-full flex flex-col h-full">
      <Accordion
        multiple
        defaultValue={inboxMailGroups.map((group) => group.value)}
        className={"flex items-center justify-center w-full h-full"}
      >
        {inboxMailGroups.map((group) => {
          const mails = inboxMails.filter((mail) => mail.group === group.value);

          if (mails.length === 0) return null;

          return (
            <AccordionItem
              key={group.value}
              value={group.value}
              className={"w-full group divide-y border-b"}
            >
              <AccordionTrigger className="**:data-[slot=accordion-trigger-icon]:hidden rounded-none h-12 flex items-center hover:no-underline cursor-pointer bg-sidebar-accent">
                <EqualPadding className="flex items-center w-full h-full">
                  <span className="flex items-center gap-2 text-secondary-foreground font-normal text-xs">
                    <IconCaretDownFilled
                      size={16}
                      className="transition-transform group-data-open:rotate-180 -translate-x-px"
                    />
                    {group.label}
                  </span>
                </EqualPadding>
              </AccordionTrigger>
              <AccordionContent className={"w-full pb-0"}>
                <div className="divide-y">
                  {mails.map((mail) => (
                    <InboxMailRow
                      key={mail.id}
                      mail={mail}
                      selected={selectedIds.includes(mail.id)}
                      onSelectedChange={() => onToggleMail(mail.id)}
                    />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
};
