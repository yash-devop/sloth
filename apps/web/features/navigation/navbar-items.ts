import { IconChecklist, IconHistory, IconSparkles } from "@tabler/icons-react";
import type { NavbarItemType } from "./navbar.type";

// Counts are placeholder fixtures until the inbox query layer exposes them.
export const NAVBAR_ITEMS_DATA: NavbarItemType[] = [
  {
    title: "Triage",
    href: "/inbox",
    icon: IconSparkles,
    count: 5,
  },
  {
    title: "Tasks",
    href: "/inbox/tasks",
    icon: IconChecklist,
    count: 4,
  },
  {
    title: "Agent Log",
    href: "/inbox/agent-log",
    icon: IconHistory,
    count: 3,
  },
];
