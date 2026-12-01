import PageWrapper from "@/components/wrappers/page-wrapper";
import { Button } from "@repo/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@repo/ui/input-group";
import { IconFilterFilled, IconSearch } from "@tabler/icons-react";
import { Input } from "@repo/ui";

export default function InboxPage() {
  return (
    <PageWrapper
      title="Inbox"
      actions={
        <header className="flex w-full h-full">
          <nav className="flex flex-col md:flex-row justify-between items-start md:items-center w-full h-full">
            <div className="flex-1 flex items-center justify-center w-full">
              <div className="max-w-lg w-full flex items-center gap-x-2">
                <InputGroup className="text-secondary-foreground w-full">
                  <InputGroupAddon>
                    <IconSearch className="shrink-0" />
                  </InputGroupAddon>
                  <InputGroupInput type="search" placeholder="Search" />
                </InputGroup>
                <Button
                  variant={"outline"}
                  className="text-secondary-foreground cursor-pointer"
                >
                  <IconFilterFilled />
                  Filter
                </Button>
              </div>
            </div>
            <p className="text-[12px] text-secondary-foreground dark:text-neutral-500">
              Last sync at 9:49pm
            </p>
          </nav>
        </header>
      }
    >
      <div className="w-full py-2.5 md:py-3 flex items-center gap-4">
        <Input type="text" className={"size-4 p-2 shrink-0 rounded-sm mt-1"} />
      </div>
    </PageWrapper>
  );
}
