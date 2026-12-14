import { TriageQueueView } from "@/features/triage/components/queue";
import { Suspense } from "react";

export default function InboxPage() {
  return (
    <Suspense fallback={null}>
      <TriageQueueView />
    </Suspense>
  );
}
