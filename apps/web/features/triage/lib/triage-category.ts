import {
  EMAIL_PREPARED_ACTION_META,
  EMAIL_TRIAGE_CATEGORY_META,
  type EmailPreparedActionType,
  type EmailTriageCategoryType,
} from "@repo/schemas";
import {
  IconArchive,
  IconChecklist,
  IconInfoCircle,
  IconMessageReply,
  IconPencil,
} from "@tabler/icons-react";
import type { ComponentType } from "react";

/** Visual layer for the shared category contract; labels/actions come from schemas. */
export type TriageCategoryBadgeMetaType = {
  variant: "neutral" | "info" | "success" | "low";
  icon: ComponentType<{ className?: string }>;
};

export const TRIAGE_CATEGORY_BADGE_META: Record<
  EmailTriageCategoryType,
  TriageCategoryBadgeMetaType
> = {
  REQUIRES_REPLY: { variant: "info", icon: IconMessageReply },
  ACTION_TASK: { variant: "success", icon: IconChecklist },
  FYI: { variant: "neutral", icon: IconInfoCircle },
  NOISE: { variant: "low", icon: IconArchive },
};

/** One prepared action per category; `Review Draft` opens the drawer, others execute. */
export const TRIAGE_PREPARED_ACTION_VISUALS_META: Record<
  EmailPreparedActionType,
  {
    icon: ComponentType<{ className?: string }>;
    buttonVariant: "default" | "outline";
  }
> = {
  SEND_REPLY: { icon: IconPencil, buttonVariant: "outline" },
  CREATE_TASK: { icon: IconChecklist, buttonVariant: "default" },
  ARCHIVE: { icon: IconArchive, buttonVariant: "outline" },
};

export const toTriageCategoryLabel = (category: EmailTriageCategoryType) =>
  EMAIL_TRIAGE_CATEGORY_META[category].label;

export const toTriagePreparedAction = (
  category: EmailTriageCategoryType,
): EmailPreparedActionType =>
  EMAIL_TRIAGE_CATEGORY_META[category].preparedAction;

/** The one action the human approves for this category, e.g. `Review Draft`. */
export const toTriagePreparedActionLabel = (
  category: EmailTriageCategoryType,
) => EMAIL_PREPARED_ACTION_META[toTriagePreparedAction(category)].label;
