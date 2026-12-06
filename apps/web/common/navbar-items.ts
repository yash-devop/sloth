import {
  IconChecklist,
  IconHistory,
  IconSparkles,
  type Icon,
} from "@tabler/icons-react";
import { inboxMails } from "./inbox-mails";

export type NavbarItem = {
  title: string;
  href: string;
  icon: Icon;
  count?: number;
};

export const navbarItems: NavbarItem[] = [
  {
    title: "Triage",
    href: "/inbox",
    icon: IconSparkles,
    count: inboxMails.filter((mail) => mail.unread).length,
  },
  {
    title: "Tasks",
    href: "/inbox/tasks",
    icon: IconChecklist,
    count: inboxMails.filter((mail) => mail.action).length,
  },
  {
    title: "Agent Log",
    href: "/inbox/agent-log",
    icon: IconHistory,
    count: inboxMails.filter((mail) => mail.category === "PROMOTIONS").length,
  },
];
