"use client";

import { NAVBAR_ACCOUNTS_DATA } from "@/features/navigation/navbar.mocks";
import { NAVBAR_ITEMS_DATA } from "@/features/navigation/navbar-items";
import { Button } from "@repo/ui";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/avatar";
import { cn } from "@repo/ui/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LastSyncSection, SyncIconButton } from "./inbox";
import { SlothIcon } from "./icons";
import { NavbarAccountMenu } from "./navbar-account-menu";
import { EqualPadding } from "./wrappers/equal-padding";

const isActivePath = (pathname: string, href: string) =>
  href === "/inbox" ? pathname === href : pathname.startsWith(href);

export const Navbar = () => {
  const pathname = usePathname();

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
              {NAVBAR_ITEMS_DATA.map((item) => {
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
