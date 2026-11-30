import PageWrapper from "@/components/wrappers/page-wrapper";
import { Button } from "@repo/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@repo/ui/input-group";
import { IconFilterFilled, IconSearch } from "@tabler/icons-react";

export default function InboxPage() {
  return (
    <PageWrapper title="Inbox">
      <header
        className="flex w-full h-full pl-2 pr-2 md:pr-0
      "
      >
        <nav className="flex flex-col md:flex-row justify-between items-start md:items-center w-full h-full">
          <div className="flex-1 flex items-center justify-center w-full">
            <div className="max-w-lg w-full flex items-center gap-x-2">
              <InputGroup className="text-secondary-foreground w-full">
                <InputGroupAddon>
                  <IconSearch />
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
          <p className="text-xs text-secondary-foreground">
            Last sync at 9:49pm
          </p>
        </nav>
      </header>
    </PageWrapper>
  );
}
