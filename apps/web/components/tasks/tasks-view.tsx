"use client";

import { InboxApprovalDrawer } from "@/components/inbox";
import { EqualPadding } from "@/components/wrappers/equal-padding";
import { PageWrapper } from "@/components/wrappers/page-wrapper";
import { toInboxTaskSections } from "@/features/inbox/inbox-triage";
import type { InboxTaskType } from "@/features/inbox/inbox.type";
import { useInboxTriage } from "@/hooks/use-inbox-triage";
import { useMemo } from "react";
import { TaskSectionList } from "./task-section-list";
import { TasksEmptyState } from "./tasks-empty-state";

export const TasksView = () => {
  const {
    mails,
    selectedMail,
    isDrawerOpen,
    openMail,
    closeDrawer,
    approveMail,
    rejectMail,
    toggleTask,
  } = useInboxTriage();

  const sections = useMemo(() => toInboxTaskSections(mails), [mails]);
  const tasks = sections.flatMap((section) => section.tasks);
  const openTaskCount = tasks.filter((task) => !task.isCompleted).length;
  const isAllCompleted = tasks.length > 0 && openTaskCount === 0;

  const handleToggleTask = (task: InboxTaskType) =>
    toggleTask(task.mailId, task.actionItemId);

  const handleApprove = (mailId: string, draft?: string) => {
    approveMail(mailId, draft);
    closeDrawer();
  };

  const handleReject = (mailId: string) => {
    rejectMail(mailId);
    closeDrawer();
  };

  return (
    <>
      <PageWrapper
        title="Tasks"
        extras={
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {openTaskCount} open · {tasks.length - openTaskCount} done
          </span>
        }
      >
        <div className="w-full border-t">
          {isAllCompleted || tasks.length === 0 ? (
            <TasksEmptyState hasTasks={tasks.length > 0} />
          ) : (
            <TaskSectionList
              sections={sections}
              onToggleTask={handleToggleTask}
              onViewMail={openMail}
            />
          )}
        </div>

        <EqualPadding className="w-full">
          <p className="text-[11px] text-muted-foreground">
            Tasks are derived from Sloth&apos;s extracted action items and
            deadlines. Nothing is synced to your calendar yet.
          </p>
        </EqualPadding>
      </PageWrapper>

      <InboxApprovalDrawer
        mail={selectedMail}
        isOpen={isDrawerOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) closeDrawer();
        }}
        onApprove={handleApprove}
        onReject={handleReject}
        onToggleActionItem={toggleTask}
      />
    </>
  );
};
