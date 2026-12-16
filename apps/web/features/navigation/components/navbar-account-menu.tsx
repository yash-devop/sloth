"use client";

import { NAVBAR_ACCOUNTS_DATA } from "@/features/navigation/data/navbar.mocks";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/avatar";
import { cn } from "@repo/ui/cn";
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
  IconStack2,
} from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";

const allAccounts = null;

export const NavbarAccountMenu = ({
  compact = false,
  showAll = false,
  defaultAccount = null,
  className,
}: {
  compact?: boolean;
  showAll?: boolean;
  defaultAccount?: string | null;
  className?: string;
}) => {
  const [selectedAccount, setSelectedAccount] = useState<string | null>(
    defaultAccount,
  );
  const activeAccount =
    selectedAccount ??
    (showAll ? allAccounts : (NAVBAR_ACCOUNTS_DATA[0] ?? null));
  const options = showAll
    ? [allAccounts, ...NAVBAR_ACCOUNTS_DATA]
    : NAVBAR_ACCOUNTS_DATA;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open account menu"
        className={cn(
          "flex items-center gap-2 rounded-full border border-input bg-white dark:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50",
          compact ? "h-8 px-2.5 text-[13px] text-muted-foreground" : "p-1",
          className,
        )}
      >
        <Avatar className={"size-5 ring ring-border"}>
          <AvatarImage src="https://github.com/shadcn.png" />
          <AvatarFallback className={"text-[10px]"}>CN</AvatarFallback>
        </Avatar>
        {compact ? (
          <>
            <span className="max-w-40 truncate">
              {selectedAccount ?? "All"}
            </span>
            <IconChevronDown size={14} />
          </>
        ) : (
          <>
            {activeAccount && (
              <span className="max-w-40 truncate pe-1 text-[13px] text-muted-foreground">
                {activeAccount}
              </span>
            )}
            <IconChevronDown size={16} className="text-secondary-foreground" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {!compact && (
          <>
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
          </>
        )}

        <DropdownMenuGroup>
          <DropdownMenuLabel>
            {showAll ? "Accounts" : "Gmail accounts"}
          </DropdownMenuLabel>
          {options.map((account) => (
            <DropdownMenuItem
              key={account ?? "all"}
              onClick={() => setSelectedAccount(account)}
            >
              {account === allAccounts ? <IconStack2 /> : <IconBrandGmail />}
              <span className="truncate">{account ?? "All accounts"}</span>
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
