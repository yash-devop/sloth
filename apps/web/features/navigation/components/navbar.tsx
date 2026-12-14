"use client";

import { SlothIcon } from "@/components/icons";
import { EqualPadding } from "@/components/wrappers/equal-padding";
import { isActivePath } from "@/features/navigation/lib/is-active-path";
import { NAVBAR_ACCOUNTS_DATA } from "@/features/navigation/data/navbar.mocks";
import { useNavbarItems } from "@/features/navigation/hooks/use-navbar-items";
import {
  LastSyncSection,
  SyncIconButton,
} from "@/features/triage/components/queue/last-sync";
import { Button } from "@repo/ui";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/avatar";
import { cn } from "@repo/ui/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavBadge } from "./nav-badge";
import { NavbarAccountMenu } from "./navbar-account-menu";

export const Navbar = () => {
  const pathname = usePathname();
  const navbarItems = useNavbarItems();

  return (
    <>
      <header className="flex h-[52px] shrink-0 items-center justify-between gap-3 px-4 md:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <Link href="/inbox" aria-label="Go to inbox" className="shrink-0">
            <SlothIcon />
          </Link>
          <NavbarAccountMenu compact showAll />
        </div>

        <div className="flex items-center gap-1">
          <SyncIconButton />
          <Link
            href="/inbox/settings"
            aria-label="Account settings"
            className="shrink-0"
          >
            <Avatar className={"size-5 ring ring-border"}>
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback className={"text-[10px]"}>CN</AvatarFallback>
            </Avatar>
          </Link>
        </div>
      </header>

      <header className="hidden h-12 shrink-0 items-center md:flex">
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
                    nativeButton={false}
                    render={<Link href={item.href} />}
                    className={cn(
                      "text-[13px] select-none h-8",
                      isActive
                        ? "bg-secondary-foreground/10 text-foreground border"
                        : "text-muted-foreground bg-transparent",
                    )}
                  >
                    {/* <item.icon /> */}
                    <span>{item.title}</span>
                    <NavBadge
                      count={item.count ?? 0}
                      isActive={isActive}
                      className="ml-0.5"
                    />
                  </Button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <LastSyncSection />
            <NavbarAccountMenu
              defaultAccount={NAVBAR_ACCOUNTS_DATA[0] ?? null}
            />
          </div>
        </EqualPadding>
      </header>
    </>
  );
};
