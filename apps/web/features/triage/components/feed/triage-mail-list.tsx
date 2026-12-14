import type { TriageMailSectionType } from "@/features/triage/types/triage.type";
import type { TriageMailType } from "@/features/triage/types/triage.type";
import { EqualPadding } from "@/components/wrappers/equal-padding";
import { TriageMailRow } from "./triage-mail-row";

export const TriageMailList = ({
  sections,
  selectedIds,
  activeMailId,
  onToggleMail,
  onOpenMail,
  onExecuteAction,
}: {
  sections: TriageMailSectionType[];
  selectedIds: string[];
  activeMailId: string | null;
  onToggleMail: (id: string) => void;
  onOpenMail: (id: string) => void;
  onExecuteAction: (mail: TriageMailType) => void;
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
                <TriageMailRow
                  key={mail.id}
                  mail={mail}
                  isSelected={selectedIds.includes(mail.id)}
                  isActive={mail.id === activeMailId}
                  onSelectedChange={() => onToggleMail(mail.id)}
                  onOpenMail={onOpenMail}
                  onExecuteAction={onExecuteAction}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
