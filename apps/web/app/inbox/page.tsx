"use client";
import { LastSyncSection, TotalEmails } from "@/components/inbox";
import { EqualPadding } from "@/components/wrappers/equal-padding";
import PageWrapper from "@/components/wrappers/page-wrapper";
import { Input, Tabs, TabsList, TabsTrigger } from "@repo/ui";
import { Button } from "@repo/ui/button";
import { cn } from "@repo/ui/cn";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@repo/ui/input-group";
import { IconFilterFilled, IconReload, IconSearch } from "@tabler/icons-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type TabsContentType = {
  name: string;
  value: string;
  count: string;
  color: string;
};
const TABS_CONTENT: TabsContentType[] = [
  {
    name: "All",
    value: "all",
    count: "4203",
    color: "var(--color-primary)",
  },
  {
    name: "Unread",
    value: "unread",
    count: "42",
    color: "#FFD400",
  },
  {
    name: "Important",
    value: "important",
    count: "221",
    color: "#17DCC2",
  },
  {
    name: "Needs reply",
    count: "55",
    value: "needs_reply",
    color: "#177DDC",
  },
  {
    name: "Deadline",
    value: "deadline",
    count: "10",
    color: "#E33500",
  },
];

const activeTabClass = cn(
  "h-7 py-1 pl-2 pr-1 rounded-md",
  "group-data-[variant=line]/tabs-list:data-active:border-border group-data-[variant=line]/tabs-list:data-active:bg-input/30",
  "dark:group-data-[variant=line]/tabs-list:data-active:border-border dark:group-data-[variant=line]/tabs-list:data-active:bg-input/30",
);

export default function InboxPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const activeFilter = searchParams.get("filter") ?? "all";

  const handleFilters = (filter: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("filter", filter);

    replace(`${pathname}?${params.toString()}`);
  };

  return (
    <PageWrapper
      title="Inbox"
      actions={
        <header className="flex w-full h-full">
          <nav className="flex flex-col lg:flex-row lg:justify-between lg:items-center items-start w-full h-full gap-2 lg:gap-x-2">
            <div className="flex-1 flex lg:items-center lg:justify-center w-full">
              <div className="lg:max-w-lg w-full flex items-center gap-x-2">
                <InputGroup className="text-secondary-foreground w-full">
                  <InputGroupAddon>
                    <IconSearch className="shrink-0" />
                  </InputGroupAddon>
                  <InputGroupInput
                    type="search"
                    placeholder="Search"
                    className="w-full"
                  />
                </InputGroup>
                <Button
                  variant={"outline"}
                  className="cursor-pointer shrink-0 text-secondary-foreground"
                >
                  <IconFilterFilled />
                  <span className="hidden md:block">Filter</span>
                </Button>
                <Button variant={"default"} className="cursor-pointer shrink-0">
                  <IconReload />
                  Sync mails
                </Button>
              </div>
            </div>
            <LastSyncSection className="w-full lg:w-auto justify-between lg:justify-center px-1 pt-1" />
          </nav>
        </header>
      }
      className=""
      sticky
      toolbar={
        <div className="w-full border-b">
          <EqualPadding className="w-full flex items-center gap-4 md:px-6!">
            <Input
              type="text"
              className={"size-4 p-2 shrink-0 rounded-sm mt-1"}
            />
            <Tabs
              value={activeFilter}
              onValueChange={handleFilters}
              className={
                "min-w-0 flex-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              }
            >
              <TabsList variant="line" className={"gap-4"}>
                {TABS_CONTENT.length > 0
                  ? TABS_CONTENT.map((tabItemUnit) => {
                      return (
                        <TabsTrigger
                          key={tabItemUnit.value}
                          value={tabItemUnit.value}
                          className={cn(
                            "group-data-horizontal/tabs:after:bottom-[-15px] text-xs flex items-center cursor-pointer py-1 pl-2 pr-1 h-[29px]!",
                            activeFilter === tabItemUnit.value &&
                              activeTabClass,
                          )}
                        >
                          <div
                            className="size-1 rounded-full bg-primary shrink-0"
                            style={{
                              backgroundColor: tabItemUnit.color,
                            }}
                          ></div>
                          <span className="font-medium">
                            {tabItemUnit.name}
                          </span>
                          <div className="bg-secondary h-full rounded-sm border px-1 py-1 text-[11px] flex items-center justify-center shrink-0">
                            {tabItemUnit.count}
                          </div>
                        </TabsTrigger>
                      );
                    })
                  : null}
              </TabsList>
            </Tabs>
            <TotalEmails className="hidden lg:flex ml-auto shrink-0" />
          </EqualPadding>
        </div>
      }
    >
      {/* CHILDREN */}

      {/* Add Empty states */}
      {/* add email loading states - fetching */}
    </PageWrapper>
  );
}
