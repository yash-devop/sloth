import { useCallback, useMemo, useState } from "react";

type SelectableMailType = { id: string };

export const useInboxSelection = (mails: SelectableMailType[]) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const mailIds = useMemo(() => mails.map((mail) => mail.id), [mails]);

  const isAllSelected =
    mailIds.length > 0 && selectedIds.length === mailIds.length;
  const hasPartialSelection = selectedIds.length > 0 && !isAllSelected;

  const toggleAll = useCallback(() => {
    setSelectedIds(isAllSelected ? [] : mailIds);
  }, [isAllSelected, mailIds]);

  const toggle = useCallback((id: string) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((mailId) => mailId !== id)
        : [...current, id],
    );
  }, []);

  return { selectedIds, isAllSelected, hasPartialSelection, toggleAll, toggle };
};
