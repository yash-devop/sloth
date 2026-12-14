import {
  PriorityHighIcon,
  PriorityLowIcon,
  PriorityMediumIcon,
} from "@/components/icons";
import { EMAIL_PRIORITY_META, type EmailPriorityType } from "@repo/schemas";
import { IconUrgent } from "@tabler/icons-react";
import type { ComponentType } from "react";

export type TriagePriorityBadgeMetaType = {
  label: string;
  variant: "low" | "medium" | "high" | "urgent";
  icon: ComponentType<{ className?: string }>;
};

export const TRIAGE_PRIORITY_BADGE_META: Record<
  EmailPriorityType,
  TriagePriorityBadgeMetaType
> = {
  LOW: {
    label: EMAIL_PRIORITY_META.LOW.label,
    variant: "low",
    icon: PriorityLowIcon,
  },
  MEDIUM: {
    label: EMAIL_PRIORITY_META.MEDIUM.label,
    variant: "medium",
    icon: PriorityMediumIcon,
  },
  HIGH: {
    label: EMAIL_PRIORITY_META.HIGH.label,
    variant: "high",
    icon: PriorityHighIcon,
  },
  URGENT: {
    label: EMAIL_PRIORITY_META.URGENT.label,
    variant: "urgent",
    icon: IconUrgent,
  },
};
