"use client";

import {
  IconCircleCheck,
  IconCircleX,
  IconInfoCircle,
  IconX,
} from "@tabler/icons-react";
import { isValidElement, type ReactNode } from "react";
import { toast as sonnerToast } from "sonner";
import type { Action, ExternalToast, ToastT } from "sonner";

type ToastType = Extract<
  ToastT["type"],
  "success" | "error" | "warning" | "info" | "default"
>;

type ToastInputType = Omit<
  ExternalToast,
  "id" | "jsx" | "delete" | "promise" | "title" | "description"
> & {
  title: ReactNode;
  description?: ReactNode;
  type?: ToastType;
};

type ToastPropsType = ToastInputType & { id: number | string };

/** Icon per toast type; `default` stays iconless on purpose. */
const TOAST_ICONS_META: Record<ToastType, ReactNode> = {
  success: (
    <IconCircleCheck className="fill-emerald-500 text-white" size={20} />
  ),
  error: <IconCircleX className="fill-red-500 text-white" size={20} />,
  info: <IconInfoCircle className="fill-blue-500 text-white" size={20} />,
  warning: <IconInfoCircle className="fill-amber-500 text-white" size={20} />,
  default: null,
};

const isAction = (value: unknown): value is Action =>
  typeof value === "object" &&
  value !== null &&
  !isValidElement(value) &&
  "label" in value &&
  "onClick" in value &&
  typeof (value as Action).onClick === "function";

/**
 * Renders a toast with the design-system markup instead of sonner's default
 * shell. Requires `<Toaster />` to be mounted once in the app root.
 */
export const toast = (input: ToastInputType): string | number =>
  sonnerToast.custom((id) => <Toast {...input} id={id} />);

const Toast = ({
  title,
  description,
  id,
  type = "default",
  action,
  cancel,
}: ToastPropsType) => {
  const toastAction = isAction(action) ? action : undefined;
  const toastCancel = isAction(cancel) ? cancel : undefined;

  return (
    <ToastRoot id={id} type={type}>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        {title || description ? (
          <div className="w-full">
            {title ? (
              <p className="text-sm font-medium text-popover-foreground">
                {title}
              </p>
            ) : null}
            {description ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        ) : null}

        {toastAction || toastCancel ? (
          <div className="flex items-center gap-3">
            {toastAction ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-medium text-blue-500"
                onClick={(event) => {
                  sonnerToast.dismiss(id);
                  toastAction.onClick?.(event);
                }}
              >
                {toastAction.label}
              </button>
            ) : null}

            {toastCancel ? (
              <button
                type="button"
                className="cursor-pointer text-xs font-medium text-muted-foreground"
                onClick={(event) => {
                  toastCancel.onClick?.(event);
                  sonnerToast.dismiss(id);
                }}
              >
                {toastCancel.label}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </ToastRoot>
  );
};

const ToastRoot = ({
  id,
  children,
  type = "default",
}: {
  id: number | string;
  children: ReactNode;
  type?: ToastType;
}) => (
  <div
    data-slot="toast"
    className="flex w-full items-start gap-2 rounded-lg bg-popover px-3 py-4 text-popover-foreground shadow-lg ring-1 ring-border"
  >
    <span className="shrink-0">{TOAST_ICONS_META[type]}</span>
    {children}
    <button
      type="button"
      aria-label="Dismiss notification"
      onClick={() => sonnerToast.dismiss(id)}
      className="shrink-0 cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
    >
      <IconX size={15} />
    </button>
  </div>
);

export type { ToastInputType, ToastType };
