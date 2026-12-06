"use client";
import { inboxFilterTabs } from "@/common/inbox-tabs";
import { inboxMails } from "@/common/inbox-mails";
import {
  InboxMobileTab,
  InboxTabTrigger,
  LastSyncSection,
  TotalEmails,
} from "@/components/inbox";
import { InboxMailList } from "@/components/inbox/inbox-mail-list";
import { EqualPadding } from "@/components/wrappers/equal-padding";
import PageWrapper from "@/components/wrappers/page-wrapper";
import { Checkbox, Input, Tabs, TabsList } from "@repo/ui";
import { Button } from "@repo/ui/button";
import { Carousel, CarouselContent, CarouselItem } from "@repo/ui/carousel";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@repo/ui/input-group";
import { useInboxSelection } from "@/components/inbox/use-inbox-selection";
import { IconFilterFilled, IconReload, IconSearch } from "@tabler/icons-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function InboxPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const { selectedIds, allSelected, someSelected, toggleAll, toggle } =
    useInboxSelection(inboxMails);

  const activeFilter = searchParams.get("filter") ?? "all";

  const handleFilters = (filter: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("filter", filter);

    replace(`${pathname}?${params.toString()}`);
  };

  return (
    <PageWrapper
      sticky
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
      toolbar={
        <div className="w-full border-b">
          <EqualPadding className="w-full flex items-center gap-4">
            <Checkbox
              aria-label="Select all emails"
              checked={allSelected}
              indeterminate={someSelected}
              disabled={inboxMails.length === 0}
              onCheckedChange={toggleAll}
              className={"size-4 p-2 shrink-0 rounded-sm mt-1"}
            />
            <Carousel
              opts={{ align: "start", containScroll: "trimSnaps" }}
              className="md:hidden min-w-0 flex-1 -mb-2.5"
            >
              <CarouselContent className="-ml-2">
                {inboxFilterTabs.map((tab) => (
                  <CarouselItem
                    key={tab.value}
                    className="basis-auto pl-2 pb-2.5"
                  >
                    <InboxMobileTab
                      tab={tab}
                      active={activeFilter === tab.value}
                      onValueChange={handleFilters}
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
            <Tabs
              value={activeFilter}
              onValueChange={handleFilters}
              className={
                "hidden md:flex min-w-0 flex-1 overflow-x-auto overflow-y-hidden pb-3 -mb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              }
            >
              <TabsList variant="line" className={"gap-4"}>
                {inboxFilterTabs.map((tab) => (
                  <InboxTabTrigger
                    key={tab.value}
                    tab={tab}
                    active={activeFilter === tab.value}
                  />
                ))}
              </TabsList>
            </Tabs>
            <TotalEmails className="hidden lg:flex ml-auto shrink-0" />
          </EqualPadding>
        </div>
      }
    >
      <InboxMailList selectedIds={selectedIds} onToggleMail={toggle} />

      {/* Add Empty states */}
      {/* add email loading states - fetching */}
    </PageWrapper>
  );
}
