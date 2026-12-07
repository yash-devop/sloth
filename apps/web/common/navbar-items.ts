import {
  IconChecklist,
  IconHistory,
  IconSparkles,
  type Icon,
} from "@tabler/icons-react";
import { INBOX_MAILS_DATA } from "./inbox-mails";

export type NavbarItem = {
  title: string;
  href: string;
  icon: Icon;
  count?: number;
};

export const NAVBAR_ITEMS_DATA: NavbarItem[] = [
  {
    title: "Triage",
    href: "/inbox",
    icon: IconSparkles,
    count: INBOX_MAILS_DATA.filter((mail) => mail.unread).length,
  },
  {
    title: "Tasks",
    href: "/inbox/tasks",
    icon: IconChecklist,
    count: INBOX_MAILS_DATA.filter((mail) => mail.action).length,
  },
  {
    title: "Agent Log",
    href: "/inbox/agent-log",
    icon: IconHistory,
    count: INBOX_MAILS_DATA.filter((mail) => mail.category === "PROMOTIONS")
      .length,
  },
];
