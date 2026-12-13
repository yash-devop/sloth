import { IconChecklist, IconHistory, IconSparkles } from "@tabler/icons-react";
import type { NavbarItemType } from "./navbar.type";

// Counts are resolved live from the local triage store in `useNavbarItems`.
export const NAVBAR_ITEMS_DATA: NavbarItemType[] = [
  {
    title: "Triage",
    href: "/inbox",
    icon: IconSparkles,
  },
  {
    title: "Tasks",
    href: "/inbox/tasks",
    icon: IconChecklist,
  },
  {
    title: "Agent Log",
    href: "/inbox/agent-log",
    icon: IconHistory,
  },
];
