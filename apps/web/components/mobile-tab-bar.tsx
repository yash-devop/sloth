"use client";

import { NAVBAR_ITEMS_DATA } from "@/features/navigation/navbar-items";
import { Button } from "@repo/ui";
import { cn } from "@repo/ui/cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

const isActivePath = (pathname: string, href: string) =>
  href === "/inbox" ? pathname === href : pathname.startsWith(href);

export const MobileTabBar = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="mt-1 flex h-[60px] shrink-0 items-center gap-1 rounded-xl border border-input bg-background px-2 md:hidden"
    >
      {NAVBAR_ITEMS_DATA.map((item) => {
        const isActive = isActivePath(pathname, item.href);

        return (
          <div key={item.title} className="flex-1">
            <Button
              variant={"secondary"}
              size={"lg"}
              nativeButton={false}
              render={
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "w-full flex flex-col items-center justify-center gap-0.5 text-sm font-medium transition-colors",
                    isActive ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <span className="truncate">{item.title}</span>
                </Link>
              }
            />
          </div>
        );
      })}
    </nav>
  );
};
