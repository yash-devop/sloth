"use client";

import type {
  TriageTaskSectionType,
  TriageTaskType,
} from "@/features/triage/types/triage.type";
import { TaskRow } from "./task-row";

export const TaskSectionList = ({
  sections,
  onToggleTask,
  onViewMail,
}: {
  sections: TriageTaskSectionType[];
  onToggleTask: (task: TriageTaskType) => void;
  onViewMail: (mailId: string) => void;
}) => (
  <div className="flex w-full flex-col">
    {sections.map((section) => (
      <section key={section.id}>
        <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-3 py-2 md:px-6">
          <h2 className="text-[11px] font-semibold tracking-wide text-secondary-foreground uppercase">
            {section.label}
          </h2>
          <span className="text-[11px] tabular-nums text-muted-foreground">
            {section.tasks.length}
          </span>
        </div>

        <ul>
          {section.tasks.map((task) => (
            <li key={task.id}>
              <TaskRow
                task={task}
                onToggle={() => onToggleTask(task)}
                onViewMail={() => onViewMail(task.mailId)}
              />
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
);
