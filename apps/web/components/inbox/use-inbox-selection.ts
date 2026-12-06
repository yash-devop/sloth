import { useCallback, useMemo, useState } from "react";

type SelectableMail = { id: string };

export const useInboxSelection = (mails: SelectableMail[]) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const mailIds = useMemo(() => mails.map((mail) => mail.id), [mails]);

  const allSelected =
    mailIds.length > 0 && selectedIds.length === mailIds.length;
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggleAll = useCallback(() => {
    setSelectedIds(allSelected ? [] : mailIds);
  }, [allSelected, mailIds]);

  const toggle = useCallback((id: string) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((mailId) => mailId !== id)
        : [...current, id],
    );
  }, []);

  return { selectedIds, allSelected, someSelected, toggleAll, toggle };
};
