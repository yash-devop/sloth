"use client";

import { navbarItems } from "@/common/navbar-items";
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
      className="mt-1 flex h-[60px] shrink-0 items-stretch gap-1 rounded-xl border border-input bg-background px-2 md:hidden"
    >
      {navbarItems.map((item) => {
        const isActive = isActivePath(pathname, item.href);

        return (
          <Link
            key={item.title}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors",
              isActive ? "text-foreground" : "text-muted-foreground",
            )}
          >
            <span
              className={cn(
                "relative flex h-7 w-12 items-center justify-center rounded-full border border-transparent transition-colors",
                isActive &&
                  "border-border bg-secondary-foreground/10 text-foreground",
              )}
            >
              <item.icon className="size-4" />
              {/* {item.count !== undefined && item.count > 0 && (
                <span className="absolute -top-1 right-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold tabular-nums text-primary-foreground">
                  {item.count}
                </span>
              )} */}
            </span>
            <span className="truncate">{item.title}</span>
          </Link>
        );
      })}
    </nav>
  );
};
