import type { Icon } from "@tabler/icons-react";

export type NavbarItemType = {
  title: string;
  href: string;
  icon: Icon;
  count?: number;
};
