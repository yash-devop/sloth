"use client";

import { navbarAccounts } from "@/common/navbar-accounts";
import { navbarItems } from "@/common/navbar-items";
import { Button } from "@repo/ui";
import { cn } from "@repo/ui/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LastSyncSection } from "./inbox";
import { SlothIcon } from "./icons";
import { NavbarAccountMenu } from "./navbar-account-menu";
import { EqualPadding } from "./wrappers/equal-padding";

const isActivePath = (pathname: string, href: string) =>
  href === "/inbox" ? pathname === href : pathname.startsWith(href);

export const Navbar = () => {
  const pathname = usePathname();
  const [selectedAccount, setSelectedAccount] = useState<string | null>(
    navbarAccounts[0] ?? null,
  );

  return (
    <header className="h-12 shrink-0 flex items-center">
      <EqualPadding className="flex items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-3">
          <Link href="/inbox" aria-label="Go to inbox" className="shrink-0">
            <SlothIcon />
          </Link>

          <nav className="flex items-center gap-1">
            {navbarItems.map((item) => {
              const isActive = isActivePath(pathname, item.href);

              return (
                <Button
                  key={item.title}
                  variant="secondary"
                  size="sm"
                  render={<Link href={item.href} />}
                  className={cn(
                    "text-[13px] select-none h-8",
                    isActive
                      ? "bg-secondary-foreground/10 text-foreground border"
                      : "text-muted-foreground",
                  )}
                >
                  {/* <item.icon /> */}
                  <span>{item.title}</span>
                </Button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <LastSyncSection />
          <NavbarAccountMenu
            selectedAccount={selectedAccount}
            onSelectAccount={setSelectedAccount}
          />
        </div>
      </EqualPadding>
    </header>
  );
};
