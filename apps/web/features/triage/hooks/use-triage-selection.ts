import { useCallback, useMemo, useState } from "react";

type SelectableMailType = { id: string };

export const useTriageSelection = (mails: SelectableMailType[]) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const mailIds = useMemo(() => mails.map((mail) => mail.id), [mails]);

  /** Resolved mail leaves the list, so selection must ignore ids it no longer owns. */
  const selectedMailIds = useMemo(
    () => selectedIds.filter((id) => mailIds.includes(id)),
    [selectedIds, mailIds],
  );

  const isAllSelected =
    mailIds.length > 0 && selectedMailIds.length === mailIds.length;
  const hasPartialSelection = selectedMailIds.length > 0 && !isAllSelected;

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

  return {
    selectedIds: selectedMailIds,
    isAllSelected,
    hasPartialSelection,
    toggleAll,
    toggle,
  };
};
