import type { InboxMailSectionType } from "@/features/inbox/inbox.type";
import { EqualPadding } from "@/components/wrappers/equal-padding";
import { InboxMailRow } from "./inbox-mail-row";

export const InboxMailList = ({
  sections,
  selectedIds,
  activeMailId,
  onToggleMail,
  onOpenMail,
}: {
  sections: InboxMailSectionType[];
  selectedIds: string[];
  activeMailId: string | null;
  onToggleMail: (id: string) => void;
  onOpenMail: (id: string) => void;
}) => {
  const hasRows = sections.some((section) => section.mails.length > 0);

  if (!hasRows) {
    return (
      <EqualPadding className="text-xs text-muted-foreground">
        Nothing waiting in this view.
      </EqualPadding>
    );
  }

  return (
    <div className="flex w-full flex-col">
      {sections.map((section) => {
        if (section.mails.length === 0) return null;

        return (
          <section key={section.id} className="w-full border-b">
            {section.label ? (
              <EqualPadding className="flex items-center justify-between gap-2 bg-sidebar-accent">
                <h2 className="text-xs font-medium text-secondary-foreground">
                  {section.label}
                </h2>
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {section.mails.length}
                </span>
              </EqualPadding>
            ) : null}
            <div className="divide-y">
              {section.mails.map((mail) => (
                <InboxMailRow
                  key={mail.id}
                  mail={mail}
                  isSelected={selectedIds.includes(mail.id)}
                  isActive={mail.id === activeMailId}
                  onSelectedChange={() => onToggleMail(mail.id)}
                  onOpenMail={onOpenMail}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
