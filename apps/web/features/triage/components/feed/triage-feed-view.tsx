"use client";

import { EqualPadding } from "@/components/wrappers/equal-padding";
import { PageWrapper } from "@/components/wrappers/page-wrapper";
import { useTriageSelection } from "@/features/triage/hooks/use-triage-selection";
import { useTriage } from "@/features/triage/hooks/use-triage";
import {
  countTriageFilters,
  isArchiveableMail,
  isNoiseMail,
  isReplyRequired,
  parseTriageFilter,
  toTriageSections,
} from "@/features/triage/lib/triage-filter";
import { TRIAGE_FILTER_TABS_DATA } from "@/features/triage/lib/triage-filter-tabs";
import {
  findNextPendingMailId,
  isPendingMail,
} from "@/features/triage/lib/triage-feed";
import type { TriageMailType } from "@/features/triage/types/triage.type";
import { Checkbox, Tabs, TabsList } from "@repo/ui";
import { Carousel, CarouselContent, CarouselItem } from "@repo/ui/carousel";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@repo/ui/input-group";
import { IconSearch } from "@tabler/icons-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { TotalEmails } from "./last-sync";
import { NoiseArchiveBar } from "./noise-archive-bar";
import { TriageApprovalDrawer } from "./triage-approval-drawer";
import { TriageBriefingStrip } from "./triage-briefing-strip";
import { TriageMobileTab, TriageTabTrigger } from "./triage-filter-tab";
import { TriageMailList } from "./triage-mail-list";

export const TriageFeedView = () => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const {
    mails,
    selectedMail,
    isDrawerOpen,
    openMail,
    closeDrawer,
    approveMail,
    rejectMail,
    batchApproveMails,
    toggleTask,
  } = useTriage();

  const pendingMails = mails.filter(isPendingMail);

  const { selectedIds, isAllSelected, hasPartialSelection, toggleAll, toggle } =
    useTriageSelection(pendingMails);

  const activeFilter = parseTriageFilter(searchParams.get("filter"));

  const filterCounts = countTriageFilters(pendingMails);
  const filterTabs = TRIAGE_FILTER_TABS_DATA.map((tab) => ({
    ...tab,
    count: filterCounts[tab.value],
  }));
  const sections = toTriageSections(pendingMails, activeFilter);
  const visibleMails = sections.flatMap((section) => section.mails);

  const requiresReplyCount = pendingMails.filter(isReplyRequired).length;
  const readyToArchiveCount = pendingMails.filter(isArchiveableMail).length;
  const noiseMailIds = pendingMails.filter(isNoiseMail).map((mail) => mail.id);

  const handleExecuteAction = (mail: TriageMailType) => {
    if (isReplyRequired(mail)) {
      openMail(mail.id);
      return;
    }

    approveMail(mail.id);
  };

  const handleArchiveAllNoise = () => batchApproveMails(noiseMailIds);

  const handleFilters = (filter: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("filter", filter);

    replace(`${pathname}?${params.toString()}`);
  };

  const handleApprove = (mailId: string, draft?: string) => {
    const nextMailId = findNextPendingMailId(visibleMails, mailId);

    approveMail(mailId, draft);

    if (nextMailId) {
      openMail(nextMailId);
      return;
    }

    closeDrawer();
  };

  const handleReject = (mailId: string) => {
    const nextMailId = findNextPendingMailId(visibleMails, mailId);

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
                      <TriageMobileTab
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
                    <TriageTabTrigger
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
        <TriageBriefingStrip
          requiresReply={requiresReplyCount}
          readyToArchive={readyToArchiveCount}
        />
        {activeFilter === "noise" && noiseMailIds.length > 0 ? (
          <NoiseArchiveBar
            count={noiseMailIds.length}
            onArchiveAll={handleArchiveAllNoise}
          />
        ) : null}
        <TriageMailList
          sections={sections}
          selectedIds={selectedIds}
          activeMailId={isDrawerOpen ? (selectedMail?.id ?? null) : null}
          onToggleMail={toggle}
          onOpenMail={openMail}
          onExecuteAction={handleExecuteAction}
        />

        {/* Add Empty states */}
        {/* add email loading states - fetching */}
      </PageWrapper>

      <TriageApprovalDrawer
        mail={selectedMail}
        isOpen={isDrawerOpen}
        onOpenChange={handleDrawerOpenChange}
        onApprove={handleApprove}
        onReject={handleReject}
        onToggleActionItem={toggleTask}
      />
    </>
  );
};
