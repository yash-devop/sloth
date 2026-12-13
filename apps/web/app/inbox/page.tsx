"use client";

import {
  InboxApprovalDrawer,
  InboxBriefingStrip,
  InboxMobileTab,
  InboxTabTrigger,
  InboxToast,
  TotalEmails,
} from "@/components/inbox";
import { InboxMailList } from "@/components/inbox/inbox-mail-list";
import { useInboxSelection } from "@/components/inbox/use-inbox-selection";
import { EqualPadding } from "@/components/wrappers/equal-padding";
import { PageWrapper } from "@/components/wrappers/page-wrapper";
import {
  countInboxFilters,
  isReplyRequired,
  parseInboxFilter,
  toInboxSections,
} from "@/features/inbox/inbox-filter";
import { INBOX_FILTER_TABS_DATA } from "@/features/inbox/inbox-filter-tabs";
import {
  findNextPendingMailId,
  isPendingMail,
} from "@/features/inbox/inbox-triage";
import { useInboxTriage } from "@/hooks/use-inbox-triage";
import { Checkbox, Tabs, TabsList } from "@repo/ui";
import { Carousel, CarouselContent, CarouselItem } from "@repo/ui/carousel";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@repo/ui/input-group";
import { IconSearch } from "@tabler/icons-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function InboxPageContent() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const {
    mails,
    selectedMail,
    isDrawerOpen,
    toast,
    openMail,
    closeDrawer,
    approveMail,
    rejectMail,
    toggleActionItem,
  } = useInboxTriage();

  const pendingMails = mails.filter(isPendingMail);

  const { selectedIds, isAllSelected, hasPartialSelection, toggleAll, toggle } =
    useInboxSelection(pendingMails);

  const activeFilter = parseInboxFilter(searchParams.get("filter"));

  const filterCounts = countInboxFilters(pendingMails);
  const filterTabs = INBOX_FILTER_TABS_DATA.map((tab) => ({
    ...tab,
    count: filterCounts[tab.value],
  }));
  const sections = toInboxSections(pendingMails, activeFilter);
  const queueMails = sections.flatMap((section) => section.mails);

  const requiresReplyCount = pendingMails.filter(isReplyRequired).length;
  const readyToLabelCount = pendingMails.filter(
    (mail) => !mail.action && mail.priority === "LOW",
  ).length;

  const handleFilters = (filter: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("filter", filter);

    replace(`${pathname}?${params.toString()}`);
  };

  const handleApprove = (mailId: string, draft?: string) => {
    const nextMailId = findNextPendingMailId(queueMails, mailId);

    approveMail(mailId, draft);

    if (nextMailId) {
      openMail(nextMailId);
      return;
    }

    closeDrawer();
  };

  const handleReject = (mailId: string) => {
    const nextMailId = findNextPendingMailId(queueMails, mailId);

    rejectMail(mailId);

    if (nextMailId) {
      openMail(nextMailId);
      return;
    }

    closeDrawer();
  };

  const handleDrawerOpenChange = (isOpen: boolean) => {
    if (!isOpen) closeDrawer();
  };

  return (
    <>
      <PageWrapper
        isSticky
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
                </div>
              </div>
            </nav>
          </header>
        }
        // className="mx-auto w-full max-w-5xl px-4"
        toolbar={
          <div className="w-full border-b">
            <EqualPadding className="w-full flex items-center gap-4">
              <Checkbox
                aria-label="Select all emails"
                checked={isAllSelected}
                indeterminate={hasPartialSelection}
                disabled={pendingMails.length === 0}
                onCheckedChange={toggleAll}
                className={"size-4 p-2 shrink-0 rounded-sm mt-1"}
              />
              <Carousel
                opts={{ align: "start", containScroll: "trimSnaps" }}
                className="md:hidden min-w-0 flex-1 -mb-2.5"
              >
                <CarouselContent className="-ml-2">
                  {filterTabs.map((tab) => (
                    <CarouselItem
                      key={tab.value}
                      className="basis-auto pl-2 pb-2.5"
                    >
                      <InboxMobileTab
                        tab={tab}
                        isActive={activeFilter === tab.value}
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
                  {filterTabs.map((tab) => (
                    <InboxTabTrigger
                      key={tab.value}
                      tab={tab}
                      isActive={activeFilter === tab.value}
                    />
                  ))}
                </TabsList>
              </Tabs>
              <TotalEmails className="hidden lg:flex ml-auto shrink-0" />
            </EqualPadding>
          </div>
        }
      >
        <h1 className="sr-only">Triage</h1>
        <InboxBriefingStrip
          requiresReply={requiresReplyCount}
          readyToLabel={readyToLabelCount}
        />
        <InboxMailList
          sections={sections}
          selectedIds={selectedIds}
          activeMailId={isDrawerOpen ? (selectedMail?.id ?? null) : null}
          onToggleMail={toggle}
          onOpenMail={openMail}
        />

        {/* Add Empty states */}
        {/* add email loading states - fetching */}
      </PageWrapper>

      <InboxApprovalDrawer
        mail={selectedMail}
        isOpen={isDrawerOpen}
        onOpenChange={handleDrawerOpenChange}
        onApprove={handleApprove}
        onReject={handleReject}
        onToggleActionItem={toggleActionItem}
      />

      {toast ? <InboxToast key={toast.id} toast={toast} /> : null}
    </>
  );
}

export default function InboxPage() {
  return (
    <Suspense fallback={null}>
      <InboxPageContent />
    </Suspense>
  );
}
