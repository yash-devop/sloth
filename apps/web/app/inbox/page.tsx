import { TriageFeedView } from "@/features/triage/components/feed";
import { Suspense } from "react";

export default function InboxPage() {
  return (
    <Suspense fallback={null}>
      <TriageFeedView />
    </Suspense>
  );
}
