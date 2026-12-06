"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@repo/ui/dropdown-menu";
import {
  IconBrandGmail,
  IconCheck,
  IconChevronDown,
  IconSettings,
} from "@tabler/icons-react";
import { navbarAccounts } from "@/common/navbar-accounts";
import Link from "next/link";

export const NavbarAccountMenu = ({
  selectedAccount,
  onSelectAccount,
}: {
  selectedAccount: string | null;
  onSelectAccount: (account: string) => void;
}) => {
  const activeAccount = selectedAccount ?? navbarAccounts[0] ?? null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className="flex items-center gap-2 rounded-full border  p-1 focus-visible:ring-3 focus-visible:ring-ring/50 bg-white"
      >
        <Avatar className={"size-5 ring ring-border"}>
          <AvatarImage src="https://github.com/shadcn.png" />
          <AvatarFallback className={"text-[10px]"}>CN</AvatarFallback>
        </Avatar>
        {activeAccount && (
          <span className="max-w-40 truncate pe-1 text-[13px] text-muted-foreground">
            {activeAccount}
          </span>
        )}
        <IconChevronDown size={16} className="text-secondary-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <div className="flex items-center gap-2 px-1.5 py-1.5">
          <Avatar className={"size-5 ring ring-border"}>
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback className={"text-[10px]"}>CN</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium">CN</p>
            <p className="truncate text-[11px] text-muted-foreground">
              cn@gmail.com
            </p>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel>Gmail accounts</DropdownMenuLabel>
          {navbarAccounts.map((account) => (
            <DropdownMenuItem
              key={account}
              onClick={() => onSelectAccount(account)}
            >
              <IconBrandGmail />
              <span className="truncate">{account}</span>
              {activeAccount === account && <IconCheck className="ml-auto" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link href="/inbox/settings" />}>
          <IconSettings />
          <span>Settings</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
